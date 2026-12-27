package studio.rafli.sela.android

import android.content.Context
import android.content.SharedPreferences
import dalvik.system.DexClassLoader
import dev.brahmkshatriya.echo.common.clients.*
import dev.brahmkshatriya.echo.common.models.*
import dev.brahmkshatriya.echo.common.settings.Settings
import kotlinx.coroutines.*
import java.io.File
import java.net.URI
import java.util.UUID
import java.util.Locale
import kotlinx.serialization.json.Json
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap

private class Preferences(private val store: SharedPreferences) : Settings {
    override fun getString(key: String) = store.getString(key, null)
    override fun getStringSet(key: String) = store.getStringSet(key, null)?.toSet()
    override fun getInt(key: String) = store.all[key] as? Int
    override fun getBoolean(key: String) = store.all[key] as? Boolean
    override fun putString(key: String, value: String?) = store.edit().putString(key, value).apply()
    override fun putStringSet(key: String, value: Set<String>?) = store.edit().putStringSet(key, value).apply()
    override fun putInt(key: String, value: Int?) {
        val edit = store.edit()
        if (value == null) edit.remove(key) else edit.putInt(key, value)
        edit.apply()
    }
    override fun putBoolean(key: String, value: Boolean?) {
        val edit = store.edit()
        if (value == null) edit.remove(key) else edit.putBoolean(key, value)
        edit.apply()
    }
}

object Host {
    private val clients = ConcurrentHashMap<String, ExtensionClient>()

    // Only ExtensionInfo, after a local digest check and explicit consent, supplies the file.
    @JvmStatic @Synchronized fun open(ctx: Context, source: String, apk: File) {
        if (clients.containsKey(source)) return
        val cls = when (source) {
            "ytmusic" -> "YoutubeExtension"
            "spotify" -> "ADSpotifyExtension"
            "lyrics" -> "LrcLibExtension"
            else -> error("Unsupported source")
        }
        check(!apk.canWrite())
        val loader = DexClassLoader(apk.path, ctx.codeCacheDir.path, null, Host::class.java.classLoader)
        val type = loader.loadClass("dev.brahmkshatriya.echo.extension." + cls)
        val client = type.getDeclaredConstructor().newInstance() as ExtensionClient
        check(if (source == "lyrics") client is LyricsClient else
            client is HomeFeedClient && client is SearchFeedClient && client is TrackClient)
        client.setSettings(Preferences(ctx.getSharedPreferences("echo_" + source, 0)))
        runBlocking { withTimeout(12000) {
            client.onInitialize()
            client.onExtensionSelected()
        } }
        clients[source] = client
    }

    @JvmStatic @Synchronized fun close(source: String) { clients.remove(source) }
    @JvmStatic fun ready(source: String) = clients.containsKey(source)
    private suspend fun <T : Any> Feed<T>.firstPage() =
        getPagedData(tabs.firstOrNull { !it.isSort }).pagedData.loadPage(null).data

    // The UI gets opaque IDs and display fields only. Stream requests stay in the service.
    private data class CachedMedia(val source: String, val item: EchoMediaItem)
    private val recent = object : LinkedHashMap<String, CachedMedia>(400, .75f, true) {
        override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, CachedMedia>?) = size > 2000
    }
    private fun key(source: String, item: EchoMediaItem): String {
        val kind = when (item) { is Track -> "track"; is Album -> "album"; else -> "playlist" }
        return UUID.nameUUIDFromBytes("$source:$kind:${item.id}".toByteArray()).toString()
    }
    private fun publicItem(source: String, item: EchoMediaItem): JSONObject {
        val id = key(source, item)
        synchronized(recent) { recent[id] = CachedMedia(source, item) }
        val artist = if (item is Track) item.artists.joinToString(", ") { it.name } else item.subtitle.orEmpty()
        val kind = when (item) { is Track -> "track"; is Album -> "album"; else -> "playlist" }
        return JSONObject().put("id",id).put("kind",kind).put("extension",source)
            .put("artist",artist.take(180)).put("title",item.title.take(180))
            .put("duration",(item as? Track)?.duration ?: 0L)
            .put("album",(item as? Track)?.album?.title.orEmpty().take(180))
            .put("hasCover",item.cover is ImageHolder.NetworkRequestImageHolder)
            .put("stream",true).put("paired",false)
    }
    private fun entry(id: String): CachedMedia? = synchronized(recent) { recent[id] }

    // Serialize the reference only when saving. Never save streams, signed media URLs or headers.
    @JvmStatic fun record(id: String): JSONObject? {
        val ref = entry(id) ?: return null
        val song = ref.item as? Track ?: return null
        val image = (song.cover as? ImageHolder.NetworkRequestImageHolder)?.let {
            ImageHolder.NetworkRequestImageHolder(NetworkRequest(it.request.url), it.crop)
        }
        val metadata = Track(id=song.id,title=song.title,cover=image,duration=song.duration,
            artists=song.artists.take(12).map { Artist(it.id,it.name) },type=song.type)
        return publicItem(ref.source,song).put("reference",Json.encodeToString(Track.serializer(),metadata))
    }
    @JvmStatic fun restore(item: JSONObject) {
        val source = item.getString("extension")
        val track = Json.decodeFromString(Track.serializer(),item.getString("reference"))
        val id = key(source,track)
        require(id == item.getString("id"))
        synchronized(recent) { if (!recent.containsKey(id)) recent[id] = CachedMedia(source,track) }
    }
    @JvmStatic fun imageUrl(id: String): String? {
        val cover = entry(id)?.item?.cover as? ImageHolder.NetworkRequestImageHolder ?: return null
        return cover.request.url
    }

    private suspend fun Feed<Track>.songs(limit: Int): List<Track> {
        val pages = getPagedData(tabs.firstOrNull { !it.isSort }).pagedData
        val out = mutableListOf<Track>()
        var cursor: String? = null
        repeat(8) {
            val page = pages.loadPage(cursor)
            out.addAll(page.data)
            val next = page.continuation
            if (out.size >= limit || next == null || next == cursor) return out.take(limit)
            cursor = next
        }
        return out.take(limit)
    }

    @JvmStatic fun browse(source: String, mode: String, value: String): JSONArray = runBlocking {
        withTimeout(20000) {
            val client = clients.getValue(source)
            val sections = JSONArray()
            val single = mutableListOf<EchoMediaItem>()
            var remaining = 300
            fun section(label: String, media: List<EchoMediaItem>) {
                val items = JSONArray()
                for (item in media.distinctBy { it.id }) {
                    if (remaining <= 0) break
                    if (item !is Track && item !is Album && item !is Playlist) continue
                    items.put(publicItem(source,item))
                    remaining--
                }
                if (items.length() > 0) sections.put(JSONObject().put("title",label.take(100)).put("items",items))
            }
            when (mode) {
                "home", "search" -> {
                    val feed = if (mode == "home") (client as HomeFeedClient).loadHomeFeed()
                        else (client as SearchFeedClient).loadSearchFeed(value)
                    val shelves = feed.firstPage()
                    for (shelf in shelves) {
                        when (shelf) {
                            is Shelf.Item -> single.add(shelf.media)
                            is Shelf.Lists<*> -> section(shelf.title,shelf.list.filterIsInstance<EchoMediaItem>().take(36))
                            else -> Unit
                        }
                    }
                    section(if (mode == "search") "Hasil pencarian" else "Pilihan lagu",single)
                }
                "item","playlist","album" -> {
                    val item = when (mode) {
                        "playlist" -> Playlist(value,"Playlist",false)
                        "album" -> Album(value,"Album")
                        else -> entry(value)?.takeIf { it.source == source }?.item
                    }
                    when (item) {
                        is Album -> (client as AlbumClient).let {
                            val album = it.loadAlbum(item)
                            section(album.title,it.loadTracks(album)?.songs(300).orEmpty())
                        }
                        is Playlist -> (client as PlaylistClient).let {
                            val list = it.loadPlaylist(item)
                            section(list.title,it.loadTracks(list).songs(300))
                        }
                        else -> error("Invalid collection")
                    }
                }
                "track" -> {
                    require(source == "ytmusic" && value.matches(Regex("[a-zA-Z0-9_-]{11}")))
                    section("Lagu", listOf((client as TrackClient).loadTrack(Track(value,"YouTube Music"),false)))
                }
                else -> error("Unsupported operation")
            }
            sections
        }
    }

    // A protected provider can supply catalogue items without participating in playback.
    // Only standard, unencrypted, audio-only HTTPS sources are handed to MediaPlayer.
    @JvmStatic fun resolve(id: String): NetworkRequest = runBlocking {
        withTimeout(20000) {
            val ref = requireNotNull(entry(id))
            require(ref.source == "ytmusic")
            val client = clients.getValue(ref.source) as TrackClient
            val loaded = client.loadTrack(ref.item as Track,false)
            for (server in loaded.servers.sortedByDescending { it.quality }.take(3)) {
                val media = client.loadStreamableMedia(server,false) as? Streamable.Media.Server ?: continue
                val http = media.sources.filterIsInstance<Streamable.Source.Http>()
                    .filter { !it.isVideo && it.decryption == null && it.request.method == NetworkRequest.Method.GET }
                    .maxByOrNull { it.quality } ?: continue
                val uri = URI(http.request.url)
                val host = uri.host?.lowercase(Locale.ROOT) ?: continue
                require(uri.scheme == "https" && uri.rawUserInfo == null && uri.port in listOf(-1,443))
                require(host.endsWith(".googlevideo.com") || host.endsWith(".youtube.com") ||
                    (host == "raw.githubusercontent.com" && uri.path.matches(Regex("/YTRafli457/SELA-Lyrics/[a-f0-9]{40}/android/test/silence[.]wav"))))
                val headers = http.request.headers.filter { (name,value) ->
                    name.lowercase(Locale.ROOT) in setOf("user-agent","referer","origin","accept","accept-language") &&
                        value.length < 1024 && !value.contains('\n') && !value.contains('\r')
                }
                return@withTimeout NetworkRequest(uri.toASCIIString(),headers)
            }
            error("No supported source")
        }
    }

    @JvmStatic fun lyrics(title: String,artist: String): String = runBlocking {
        withTimeout(12000) {
            val client = clients.getValue("lyrics") as LyricsClient
            val track = Track("sela",title,artists=listOf(Artist("artist",artist)))
            val results = client.searchTrackLyrics("sela",track).firstPage()
            for (ref in results.take(3)) {
                val lines = (client.loadLyrics(ref).lyrics as? Lyrics.Timed)?.list ?: continue
                if (lines.isEmpty()) continue
                return@withTimeout lines.take(5000).joinToString("\n") {
                    String.format(Locale.ROOT,"[%02d:%02d.%03d]%s",it.startTime/60000,it.startTime/1000%60,
                        it.startTime%1000,it.text.take(512))
                }
            }
            ""
        }
    }
}

package studio.rafli.probe

import dev.brahmkshatriya.echo.common.clients.*
import dev.brahmkshatriya.echo.common.models.*
import dev.brahmkshatriya.echo.common.models.Feed.Companion.toFeed
import dev.brahmkshatriya.echo.common.settings.*

/** Only packaged in the instrumentation APK. Uses silent WebM and M4A fixtures. */
class SilenceExtension(private val url: String) : ExtensionClient, HomeFeedClient, SearchFeedClient, TrackClient, RadioClient, AlbumClient, PlaylistClient {
    private val tracks = listOf("Hening", "Senja").map {
        Track(it,it,artists=listOf(Artist("studio","Rafli Studio")),duration=6000L)
    }
    override suspend fun radio(item: EchoMediaItem,context: EchoMediaItem?) = Radio("silent","Radio")
    override suspend fun loadRadio(radio: Radio) = radio
    override suspend fun loadTracks(radio: Radio) = (tracks+listOf("New","Other","Third").map {
        Track(it,it,artists=listOf(Artist(it,it)),duration=6000L)
    }).toFeed()
    override suspend fun loadPlaylist(playlist: Playlist) = playlist
    override suspend fun loadTracks(playlist: Playlist) = tracks.toFeed()
    override suspend fun loadFeed(playlist: Playlist): Feed<Shelf>? = null
    override suspend fun loadAlbum(album: Album) = album
    override suspend fun loadTracks(album: Album) = tracks.toFeed()
    override suspend fun loadFeed(album: Album): Feed<Shelf>? = null
    override fun setSettings(settings: Settings) {}
    override suspend fun getSettingItems() = emptyList<Setting>()
    override suspend fun loadHomeFeed() = listOf<Shelf>(Shelf.Lists.Tracks("s","Pilihan",tracks)).toFeed()
    override suspend fun loadSearchFeed(query: String) = tracks.filter {
        it.title.contains(query,true)
    }.map<Track,Shelf> { Shelf.Item(it) }.toFeed()
    override suspend fun loadTrack(track: Track,isDownload: Boolean) = track.copy(
        streamables=listOf(Streamable.server(track.id,1)))
    override suspend fun loadStreamableMedia(streamable: Streamable,isDownload: Boolean): Streamable.Media {
        check(!isDownload)
        fun sample(file: String, title: String, rate: Int) = Streamable.Source.Http(
            request=NetworkRequest(url.substringBeforeLast('/')+"/"+file), quality=rate, title=title)
        // Deliberately unreadable first option proves decoder fallback without any protected audio.
        return Streamable.Media.Server(listOf(
            sample("silence.webm","Audio - audio/webm Opus",160),
            sample("ClockTest.java","Audio - audio/webm Opus",70),
            sample("silence.m4a","Audio - audio/mp4",128)
        ),false)
    }
    override suspend fun loadFeed(track: Track): Feed<Shelf>? = null
}

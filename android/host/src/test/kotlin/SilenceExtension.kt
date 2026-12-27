package studio.rafli.probe

import dev.brahmkshatriya.echo.common.clients.*
import dev.brahmkshatriya.echo.common.models.*
import dev.brahmkshatriya.echo.common.models.Feed.Companion.toFeed
import dev.brahmkshatriya.echo.common.models.Streamable.Media.Companion.toServerMedia
import dev.brahmkshatriya.echo.common.settings.*

/** Only packaged in the instrumentation APK. Uses a six-second PCM file with all samples zero. */
class SilenceExtension(private val url: String) : ExtensionClient, HomeFeedClient, SearchFeedClient, TrackClient {
    private val tracks = listOf("Hening", "Senja").map {
        Track(it,it,artists=listOf(Artist("studio","Rafli Studio")),duration=6000L)
    }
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
        return url.toServerMedia()
    }
    override suspend fun loadFeed(track: Track): Feed<Shelf>? = null
}

package studio.rafli.sela.android

import android.content.Context
import android.content.SharedPreferences
import dalvik.system.DexClassLoader
import dev.brahmkshatriya.echo.common.clients.*
import dev.brahmkshatriya.echo.common.models.*
import dev.brahmkshatriya.echo.common.settings.Settings
import kotlinx.coroutines.*
import java.io.File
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
            "spotify" -> "SpotifyExtension"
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
}

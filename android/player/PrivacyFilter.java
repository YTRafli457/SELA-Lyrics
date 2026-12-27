package studio.rafli.sela.android;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** Local rules only. No remote lists, TLS inspection or browsing logs. */
final class PrivacyFilter {
    private static final Set<String> RULES=new HashSet<>(Arrays.asList(
        "doubleclick.net","doubleclick.com","googlesyndication.com","googleadservices.com",
        "adservice.google.com","adsystem.com","amazon-adsystem.com","adsrvr.org","adnxs.com",
        "adform.net","adform.com","advertising.com","pubmatic.com","rubiconproject.com",
        "openx.net","moatads.com","adroll.com","adsafeprotected.com","criteo.com","criteo.net",
        "taboola.com","outbrain.com","yieldmo.com","casalemedia.com","smartadserver.com",
        "bidswitch.net","media.net","lijit.com","quantserve.com","scorecardresearch.com",
        "google-analytics.com","googletagmanager.com","googletagservices.com","analytics.google.com",
        "connect.facebook.net","pixel.facebook.com","analytics.tiktok.com","bat.bing.com",
        "analytics.twitter.com","ads-twitter.com","px.ads.linkedin.com","static.ads-twitter.com",
        "hotjar.com","hotjar.io","clarity.ms","fullstory.com","mixpanel.com","api.amplitude.com",
        "api.segment.io","cdn.segment.com","appsflyer.com","appsflyersdk.com","adjust.com",
        "branch.io","metrics.apple.com","matomo.cloud","mouseflow.com","luckyorange.com",
        "newrelic.com","nr-data.net","adtrafficquality.google"
    ));
    private final AtomicInteger count=new AtomicInteger();
    private final Set<String> matched=ConcurrentHashMap.newKeySet();
    private final boolean enabled;
    PrivacyFilter(boolean enabled){this.enabled=enabled;}
    boolean enabled(){return enabled;}
    int count(){return count.get();}
    String[] domains(){
        String[] result=matched.toArray(new String[0]);
        Arrays.sort(result);
        return result;
    }
    boolean block(String host){
        if(!enabled||host==null||host.length()>254)return false;
        String domain=host.toLowerCase(Locale.ROOT);
        if(domain.endsWith("."))domain=domain.substring(0,domain.length()-1);
        // Match complete DNS labels. A query string or a similar name is never a match.
        for(int dot=domain.indexOf('.');dot>=0;dot=domain.indexOf('.')){
            if(RULES.contains(domain)){matched.add(domain);count.incrementAndGet();return true;}
            domain=domain.substring(dot+1);
        }
        return false;
    }
}

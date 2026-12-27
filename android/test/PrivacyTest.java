package studio.rafli.sela.android;
public final class PrivacyTest {
    public static void main(String[] args){
        PrivacyFilter filter=new PrivacyFilter(true);
        assert filter.block("ad.doubleclick.net");
        assert filter.block("doubLeClick.net.");
        assert filter.block("www.google-analytics.com");
        for(String host:new String[]{null,"","open.spotify.com","i.scdn.co","www.youtube.com",
                "i.ytimg.com","www.google.com","googlevideo.com","exampledoubleclick.net",
                "doubleclick.net.example.org","images.example.org"})assert !filter.block(host);
        assert filter.count()==3;
        assert filter.domains().length==2;
        PrivacyFilter off=new PrivacyFilter(false);
        assert !off.block("ad.doubleclick.net")&&off.count()==0;
        System.out.println("Per-provider privacy filter, subdomains, exceptions and counts passed");
    }
}

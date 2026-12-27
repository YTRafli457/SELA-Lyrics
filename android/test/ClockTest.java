package studio.rafli.sela.android;
public class ClockTest {
    public static void main(String[] args) {
        assert SessionClock.position(1500,100,600,1,9000)==2000;
        assert SessionClock.position(1500,100,600,0,9000)==1500;
        assert SessionClock.position(-1,100,600,1,9000)==-1;
        assert SessionClock.position(4000,100,600,2,4900)==4900;
        assert SessionClock.position(5000,0,600,1,0)==5000;
        assert SessionClock.priority("com.spotify.music",true)>SessionClock.priority("echo",true);
        assert SessionClock.priority("echo",true)>SessionClock.priority("com.spotify.music",false);
        SpotifyClock s=new SpotifyClock();
        assert s.metadata("Demo","Studio","",177,10000,11000,5000);
        assert s.at(5200)==1200 && s.duration==177000;
        s.state(false,31000,12000,12100,6100);
        assert !s.running(6700)&&s.at(6700)==31000;
        s.state(true,3000,11000,14000,9000);
        assert s.at(9000)==31000;
        s.state(true,4000,14000,14100,9100);
        assert s.at(9300)==4300;
        assert s.metadata("Demo 2","Studio","",180000,19000,19000,14000);
        assert s.duration==180000&&s.at(14200)==200;
        s.state(false,75,21100,21100,16100);
        assert s.metadata("Demo 3","Studio","",220,21000,21200,16200);
        assert s.at(17700)==75&&!s.running(17700);
        assert !s.metadata("Old","Studio","",220,18000,22200,17200);
        assert !s.available(8*60*60*1000L);
        assert !SpotifyClock.recent(123000,20000);
        assert s.title.equals("Demo 3");
        System.out.println("Player priority, pause, unknown position and timeline passed.");
    }
}

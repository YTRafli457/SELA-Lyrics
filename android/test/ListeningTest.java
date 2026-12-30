package studio.rafli.sela.android;

import java.util.*;

public final class ListeningTest {
    private static Listening.Song item(String id,String title,String artist){
        return new Listening.Song(id,title,artist,"");
    }
    public static void main(String[] args){
        int[] rates={70,128,160,0};
        assert Listening.source("auto",rates)==0;
        assert Listening.source("medium",rates)==1;
        assert Listening.source("low",new int[]{0,160,32,70})==2;
        assert Listening.source("high",rates)==2;
        assert Listening.source("high",new int[]{0,0})==0;
        Listening.Song seed=item("a","Original","A");
        List<Listening.Song> pool=Arrays.asList(seed,item("x","Original (Official Video)","A"),
            item("b","Skip","B"),item("c","Third","B"),item("d","Fourth","C"),
            item("e","Fifth","D"),item("c","Third","B"),item("g","Fifth (Audio)","D"));
        Set<String> first=new HashSet<>();
        Random random=new Random(43);
        for(int n=0;n<75;n++){
            List<String> mix=Listening.mix(seed,pool,Collections.singleton("b"),random,8);
            assert mix.size()==3 && mix.containsAll(Arrays.asList("c","d","e")):mix;
            first.add(mix.get(0));
        }
        assert first.size()==3;
        assert Listening.mix(seed,Collections.singletonList(seed),Collections.emptySet(),random,8).isEmpty();
        System.out.println("Radio diversity, deduplication, recent exclusion, and rendition choices passed");
    }
}

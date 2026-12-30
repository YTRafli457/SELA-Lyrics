package studio.rafli.sela.android;

import java.util.*;

// Independent of Android and network requests so the ordering policy can be unit tested.
final class Listening {
    static int source(String mode,int[] rates){
        if("auto".equals(mode)||rates.length<2)return 0;
        List<Integer> valid=new ArrayList<>();
        for(int k:rates)if(k>0&&!valid.contains(k))valid.add(k);
        if(valid.isEmpty())return 0;
        Collections.sort(valid);
        int pick="low".equals(mode)?0:"high".equals(mode)?valid.size()-1:(valid.size()-1)/2;
        int value=valid.get(pick);
        for(int i=0;i<rates.length;i++)if(rates[i]==value)return i;
        return 0;
    }

    static final class Song {
        final String id,artist,album,name;
        Song(String id,String title,String by,String album){
            this.id=id;
            this.artist=normalize(by.split(",| feat[.]? | & ",2)[0]);
            this.album=normalize(album);
            name=artist+"|"+normalize(title.replaceAll("(?i)\\s*[(\\[](?:official |music |lyric )?(?:audio|video|lyrics?|visualizer)[)\\]]",""));
        }
        private static String normalize(String s){
            return s.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L}\\p{N}]+"," ").trim();
        }
        boolean related(Song seed){
            return (!artist.isEmpty()&&artist.equals(seed.artist))||(!album.isEmpty()&&album.equals(seed.album));
        }
    }

    // Weight early recommendations without playing them in rank order. Prefer a change
    // of artist, reject other uploads of the same recording and exclude recent listens.
    static List<String> mix(Song seed,List<Song> pool,Set<String> blocked,Random random,int limit){
        Set<String> seen=new HashSet<>();
        Set<String> keys=new HashSet<>();
        seen.add(seed.name);keys.add(seed.id);
        List<Song> candidates=new ArrayList<>();
        for(Song song:pool){
            if(blocked.contains(song.id)||blocked.contains(song.name)||!keys.add(song.id)||!seen.add(song.name))continue;
            candidates.add(song);
        }
        List<String> out=new ArrayList<>();
        String last=seed.artist;
        while(!candidates.isEmpty()&&out.size()<limit){
            double best=Double.POSITIVE_INFINITY;
            int at=0;
            for(int i=0;i<candidates.size();i++){
                Song s=candidates.get(i);
                double weight=(s.related(seed)?1.25:1)/(1+.045*i);
                if(!last.isEmpty()&&last.equals(s.artist))weight*=.25;
                double score=-Math.log(1.0-random.nextDouble())/weight;
                if(score<best){best=score;at=i;}
            }
            Song choice=candidates.remove(at);out.add(choice.id);last=choice.artist;
        }
        return out;
    }
}

import java.net.*;
import java.io.*;

public class URL_new {
  public static void main(String[] args) {
                try{
            URL url = new URL("https://www.vac.edu.np") ;// Create a BufferedReader to read the content of the URL
            // Create a BufferedReader to read the content of the URL
            BufferedReader br = new BufferedReader(new InputStreamReader(url.openStream()));
            String line;
            while ((line = br.readLine()) != null) {
                System.out.println(line);
            }
            br.close();
            } catch(IOException e){
            System.out.println(e);

    }
  }  
}

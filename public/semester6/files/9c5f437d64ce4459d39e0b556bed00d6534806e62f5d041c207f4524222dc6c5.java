import java.io.BufferedReader;
import java.io.InputStreamReader;

public class TrueTraceroute {
    public static void main(String[] args) {
        try {
            String host = "google.com";
            Process process;
            if (System.getProperty("os.name")
                    .toLowerCase().contains("win")) {
                process = Runtime.getRuntime()
                        .exec("tracert " + host);
            } else {
                process = Runtime.getRuntime()
                        .exec("traceroute " + host);
            }
            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(process.getInputStream()));
            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println(line);
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
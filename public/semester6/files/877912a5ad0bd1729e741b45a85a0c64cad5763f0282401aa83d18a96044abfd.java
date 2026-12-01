import java.net.InetAddress;
import java.util.Scanner;

public class TraceRoute {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter hostname or IP address: ");
        String host = sc.nextLine();
        try {
            InetAddress destination = InetAddress.getByName(host);
            System.out.println("\nTracing route to " + host);
            System.out.println("Destination IP: "
                    + destination.getHostAddress());
            for (int ttl = 1; ttl <= 30; ttl++) {
                System.out.print(ttl + "\t");
                long startTime = System.currentTimeMillis();
                boolean reachable = destination.isReachable(null, ttl, 3000);
                long endTime = System.currentTimeMillis();
                if (reachable) {
                    System.out.println(destination.getHostAddress()
                            + "\t" + (endTime - startTime) + " ms");
                    System.out.println("\nTrace complete.");
                    break;
                } else {
                    System.out.println("*");
                }
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
        sc.close();
    }
}
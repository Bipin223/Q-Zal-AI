import java.net.InetAddress;
import java.util.Scanner;

public class ReachabilityTest {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter hostname or IP address: ");
        String host = sc.nextLine();
        try {
            InetAddress address = InetAddress.getByName(host);
            System.out.println("Testing reachability of: " + host);
            if (address.isReachable(5000)) {
                System.out.println(host + " is reachable.");
            } else {
                System.out.println(host + " is not reachable.");
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
        sc.close();
    }
}
import java.net.*;
import java.util.Scanner;

class Program {
    public static void main(String[] args) {
        try {
            Scanner sc = new Scanner(System.in);
            System.out.print("Enter DNS name of the host: ");
            String host = sc.nextLine();
            InetAddress ip1 = InetAddress.getByName("www." + host);
            System.out.println(ip1.getCanonicalHostName());
            String hostName = ip1.getCanonicalHostName();
            System.out.println(hostName);
            System.out.println(ip1.isReachable(1000));
            sc.close();
        } catch (Exception e) {
            System.out.println(e);
        }

    }
}
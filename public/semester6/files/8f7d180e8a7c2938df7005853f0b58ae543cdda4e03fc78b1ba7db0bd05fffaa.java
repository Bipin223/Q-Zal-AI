import java.net.InetAddress;
import java.net.UnknownHostException;
public class SpamCheck {
// Reverse DNS lookup
public static void reverseDNS(String ip) {
try {
 InetAddress address = InetAddress.getByName(ip);
System.out.println("IP Address : " + ip);
System.out.println("Host Name : " + address.getHostName());
} catch (UnknownHostException e) {
System.out.println("Reverse DNS lookup failed.");
}
}
// Check DNS blacklist
public static void checkBlacklist(String ip, String blacklist) {
try {
// Reverse the IP address
String[] parts = ip.split("\\.");
String reversedIP = parts[3] + "." +
parts[2] + "." +
parts[1] + "." +
parts[0];
// Create DNSBL query
String query = reversedIP + "." + blacklist;
InetAddress.getByName(query);
System.out.println("IP is listed in: " + blacklist);
} catch (UnknownHostException e) {
System.out.println("IP is NOT listed in: " + blacklist);
}
}
public static void main(String[] args) {
String ip = "8.8.8.8";
System.out.println("=== SpamCheck ===");
// Reverse DNS lookup
reverseDNS(ip);
// Check blacklist
checkBlacklist(ip, "zen.spamhaus.org");
} }
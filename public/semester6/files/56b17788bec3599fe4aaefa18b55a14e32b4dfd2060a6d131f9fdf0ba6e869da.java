import java.awt.*;
import javax.swing.*;

public class FontSpecial {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Font");
        frame.setSize(400,400);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLocationRelativeTo(null);
        JLabel label = new JLabel("Hello, World!");
        label.setFont(new Font("Serief", Font.BOLD,27));
        label.setForeground(Color.BLACK);
        label.setBackground(Color.RED);
        label.setOpaque(true);
        frame.add(label);

        frame.setVisible(true);
    }
}

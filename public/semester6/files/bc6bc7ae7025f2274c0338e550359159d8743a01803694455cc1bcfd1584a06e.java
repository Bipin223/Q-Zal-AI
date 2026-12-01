import java.awt.*;
import javax.swing.*;

public class AbsolutePositioning {
    public static void main(String[] args) {
        JFrame frame= new JFrame("Absolute Positioning");
        frame.setSize(400,400);
        frame.setLocationRelativeTo(null);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(null);

        JButton button1 = new JButton("Button 1");
        button1.setBounds(50, 50, 100, 30);
        frame.add(button1);

        JButton button2 = new JButton("Button 2");
        button2.setBounds(250, 50, 100, 30);
        frame.add(button2);

        JButton button3 = new JButton("Button 3");
        button3.setBounds(50, 250, 100, 30);
        frame.add(button3);

        JButton button4 = new JButton("Button 4");
        button4.setBounds(250, 250, 100, 30);
        frame.add(button4);

        frame.setVisible(true);
    }
}

import java.awt.*;
import java.awt.BorderLayout;

import javax.swing.*;
public class ToolbarExample {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Toolbar Example");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(400, 300);
        frame.setLayout(new BorderLayout());
        frame.setLocationRelativeTo(null);

        JToolBar toolbar = new JToolBar();
        JButton button1 = new JButton("Button 1");
        button1.setToolTipText("bUtton 1");
        JButton button2 = new JButton("Button 2");
        button2.setToolTipText("bUtton 2");
        JButton button3 = new JButton("Button 3");
        button3.setToolTipText("bUtton 3");
        JButton button4 = new JButton("Button 4");
        button4.setToolTipText("bUtton 4");        
        JButton button5 = new JButton("Button 5");
        button5.setToolTipText("bUtton 5");

        toolbar.add(button1);
        toolbar.add(button2);
        toolbar.add(button3);
        toolbar.add(button4);
        toolbar.add(button5);

        frame.add(toolbar, BorderLayout.NORTH);
        frame.add(button1, BorderLayout.CENTER);
        
        frame.setVisible(true);
    }
}

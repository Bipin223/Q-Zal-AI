import java.awt.*;
import javax.swing.*;
import java.awt.event.*;

public class Button_click {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Events");
        frame.setLayout(new FlowLayout());
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        Button button1 = new Button("Button 1");
        Button button2 = new Button("Button 2");

        button1.addActionListener(new ActionListener() {
            public void actionPerformed(ActionEvent event) {
                JOptionPane.showMessageDialog(frame, "Button 1 was clicked");
            }
        });

        button2.addActionListener(new Button2Handler());

        frame.add(button1);
        frame.add(button2);
        frame.setSize(200,200);
        frame.setLocationRelativeTo(null);
        frame.setVisible(true);
    }
}

class Button2Handler implements ActionListener {
    public void actionPerformed(ActionEvent event) {
        JOptionPane.showMessageDialog(null, "Button 2 was clicked");
    }
}

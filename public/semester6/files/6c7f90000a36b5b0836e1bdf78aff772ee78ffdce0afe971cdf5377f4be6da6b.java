import java.awt.*;
import javax.swing.*;

public class GridLayout {
    public static void main(String[] args) {
        JFrame frame = new JFrame("GridLayout");
        frame.setSize(400,400);
        frame.setLocationRelativeTo(null);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new java.awt.GridLayout(3, 3, 10, 10));
        for (int i = 0; i < 9; i++){
            frame.add(new JButton("Button"+(i+1)));
        }


        frame.setVisible(true);
    }
    

}

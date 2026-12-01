import java.awt.*;
import javax.swing.*;

public class Flow_Layout {
    public static void main(String[] args) {
       
        JFrame f= new JFrame("Flow Layout");
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setSize(300,300);
        f.setLocationRelativeTo(null);
        FlowLayout layout = new FlowLayout(FlowLayout.RIGHT, 20, 20);
        f.setLayout(layout);
        f.add(new JButton("Save"));
        f.add(new JButton("Update"));
        f.add(new JButton("Delete"));   
        f.setVisible(true);


    }
}

import java.awt.*;
import java.awt.image.BufferedImage;
import javax.swing.*;

public class Rectangle2D {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Rectangle2D");
        frame.setSize(400, 400);
        frame.setLocationRelativeTo(null);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);

        BufferedImage image = new BufferedImage(400, 400, BufferedImage.TYPE_INT_RGB);
        Graphics2D graphics = image.createGraphics();
        graphics.setColor(Color.WHITE);
        graphics.fillRect(0, 0, image.getWidth(), image.getHeight());
        graphics.setColor(Color.BLACK);
        graphics.drawRect(60, 70, 120, 80);
        graphics.setColor(Color.BLUE);
        graphics.fillRect(220, 70, 120, 80);
        graphics.dispose();

        frame.add(new JLabel(new ImageIcon(image)));

        frame.setVisible(true);
    }
}

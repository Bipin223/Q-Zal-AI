import java.awt.Color;
import java.awt.Dimension;
import java.awt.Graphics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import javax.swing.JFrame;
import javax.swing.JPanel;
import javax.swing.SwingUtilities;

public class Rectangle2D extends JPanel {
	public static void main(String[] args) {
		SwingUtilities.invokeLater(() -> {
			JFrame frame = new JFrame("Rectangle 2D");
			frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
			frame.add(new Rectangle2D());
			frame.pack();
			frame.setLocationRelativeTo(null);
			frame.setVisible(true);
		});
	}

	public Rectangle2D() {
		setPreferredSize(new Dimension(600, 400));
		setBackground(Color.WHITE);
	}

	@Override
	protected void paintComponent(Graphics graphics) {
		super.paintComponent(graphics);

		Graphics2D drawing = (Graphics2D) graphics.create();
		drawing.setRenderingHint(RenderingHints.KEY_ANTIALIASING,
				RenderingHints.VALUE_ANTIALIAS_ON);

		int x = 100;
		int y = 60;
		int width = 400;
		int height = 260;

		drawing.setColor(Color.DARK_GRAY);
		drawing.drawOval(x - 50, y - 40, width + 100, height + 80);

		drawing.setColor(Color.BLACK);
		drawing.drawRect(x, y, width, height);

		drawing.setColor(new Color(220, 235, 255));
		drawing.fillOval(x + 75, y + 35, width - 150, height - 70);

		drawing.setColor(Color.BLUE);
		drawing.drawOval(x + 75, y + 35, width - 150, height - 70);

		drawing.setColor(Color.RED);
		drawing.drawLine(x, y, x + width, y + height);

		drawing.dispose();
	}
}

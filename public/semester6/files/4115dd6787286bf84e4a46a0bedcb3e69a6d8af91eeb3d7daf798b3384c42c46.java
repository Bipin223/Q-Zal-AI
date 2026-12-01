import java.awt.FlowLayout;
import java.awt.event.MouseAdapter;
import java.awt.event.MouseEvent;
import javax.swing.*;

public class Mouse_Adapter extends JFrame {
	JTextField numberField;
	JTextArea resultArea;
	JButton checkButton;

	public Mouse_Adapter() {
		setTitle("Mouse Adapter Example");
		setLayout(new FlowLayout());

		numberField = new JTextField(10);
		resultArea = new JTextArea(10, 25);
		checkButton = new JButton("Check Number");

		add(new JLabel("Enter a number:"));
		add(numberField);
		add(checkButton);
		add(new JScrollPane(resultArea));

		checkButton.addMouseListener(new MouseAdapter() {
			@Override
			public void mousePressed(MouseEvent event) {
				try {
					int number = Integer.parseInt(numberField.getText());
					if (number % 2 == 0) {
						resultArea.setText(number + " is an even number.");
					} else {
						resultArea.setText(number + " is an odd number.");
					}
				} catch (NumberFormatException exception) {
					resultArea.setText("Please enter a valid number.");
				}
			}

			@Override
			public void mouseReleased(MouseEvent event) {
				try {
					int number = Integer.parseInt(numberField.getText());
					String table = "Multiplication table of " + number + ":\n";

					for (int multiplier = 1; multiplier <= 10; multiplier++) {
						table += number + " x " + multiplier + " = "
								+ number * multiplier + "\n";
					}
					resultArea.setText(table);
				} catch (NumberFormatException exception) {
					resultArea.setText("Please enter a valid number.");
				}
			}
		});

		setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
		setSize(350, 250);
		setLocationRelativeTo(null);
	}

	public static void main(String[] args) {
		Mouse_Adapter window = new Mouse_Adapter();
		window.setVisible(true);
	}
}

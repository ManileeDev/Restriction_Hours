import java.awt.*;
import java.util.List;
import javax.swing.*;
import javax.swing.table.DefaultTableModel;

public class RestrictionHoursUI extends JFrame {
    private JTable table;
    private DefaultTableModel tableModel;
    private JTextField searchField;
    private JButton editButton;
    private JButton bulkEditButton;
    private JButton addButton;

    public RestrictionHoursUI() {
        setTitle("Store Restriction Hours");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(900, 500);
        setLocationRelativeTo(null);
        setLayout(new BorderLayout());

        // Table setup
        String[] columns = {"Store ID", "Day of Week", "Category", "Category Code", "Category Desc", "Has Restriction Hour", "Start Hour", "End Hour"};
        tableModel = new DefaultTableModel(columns, 0) {
            @Override
            public boolean isCellEditable(int row, int column) {
                // Allow editing for all except Store ID
                return column != 0;
            }
            @Override
            public Class<?> getColumnClass(int columnIndex) {
                if (columnIndex == 0) return Integer.class;
                if (columnIndex == 3) return Integer.class; // Category Code
                if (columnIndex == 5) return Boolean.class;
                if (columnIndex == 6 || columnIndex == 7) return Integer.class;
                return String.class;
            }
        };
        table = new JTable(tableModel);
        JScrollPane scrollPane = new JScrollPane(table);
        add(scrollPane, BorderLayout.CENTER);

        // Search panel
        JPanel searchPanel = new JPanel(new FlowLayout(FlowLayout.LEFT));
        searchPanel.add(new JLabel("Search Store ID: "));
        searchField = new JTextField(10);
        searchPanel.add(searchField);
        JButton searchButton = new JButton("Search");
        searchPanel.add(searchButton);
        add(searchPanel, BorderLayout.NORTH);

        // Action buttons panel
        JPanel actionPanel = new JPanel(new FlowLayout(FlowLayout.RIGHT));
        editButton = new JButton("Edit Store");
        bulkEditButton = new JButton("Bulk Edit");
        addButton = new JButton("Add Store");
        actionPanel.add(editButton);
        actionPanel.add(bulkEditButton);
        actionPanel.add(addButton);
        add(actionPanel, BorderLayout.SOUTH);

        // Load data
        loadTableData(RestrictionHoursData.STORE_RESTRICTIONS);

        // Search action
        searchButton.addActionListener(e -> searchStore());
        searchField.addActionListener(e -> searchStore());

        // Edit actions
        editButton.addActionListener(e -> openEditDialog());
        bulkEditButton.addActionListener(e -> openBulkEditDialog());
        addButton.addActionListener(e -> openAddDialog());
    }

    private void loadTableData(List<RestrictionHoursData.StoreRestriction> restrictions) {
        tableModel.setRowCount(0);
        for (RestrictionHoursData.StoreRestriction r : restrictions) {
            tableModel.addRow(new Object[]{
                r.storeId,
                r.dayOfWeek,
                r.category,
                r.categoryCode,
                r.categoryDesc,
                r.hasRestrictionHour,
                r.startHour,
                r.endHour
            });
        }
    }

    private void searchStore() {
        String text = searchField.getText().trim();
        if (text.isEmpty()) {
            loadTableData(RestrictionHoursData.STORE_RESTRICTIONS);
            return;
        }
        try {
            int storeId = Integer.parseInt(text);
            for (int i = 0; i < tableModel.getRowCount(); i++) {
                if ((int) tableModel.getValueAt(i, 0) == storeId) {
                    table.setRowSelectionInterval(i, i);
                    table.scrollRectToVisible(table.getCellRect(i, 0, true));
                    return;
                }
            }
            JOptionPane.showMessageDialog(this, "Store ID not found.");
        } catch (NumberFormatException e) {
            JOptionPane.showMessageDialog(this, "Please enter a valid Store ID.");
        }
    }


    // Edit single store dialog
    private void openEditDialog() {
        int row = table.getSelectedRow();
        if (row == -1) {
            JOptionPane.showMessageDialog(this, "Select a store to edit.");
            return;
        }
        StoreEditDialog dialog = new StoreEditDialog(this, row);
        dialog.setVisible(true);
    }

    // Bulk edit dialog
    private void openBulkEditDialog() {
        BulkEditDialog dialog = new BulkEditDialog(this);
        dialog.setVisible(true);
    }

    // Add new store dialog
    private void openAddDialog() {
        AddStoreDialog dialog = new AddStoreDialog(this);
        dialog.setVisible(true);
    }

    // Dialog for editing a single store
    class StoreEditDialog extends JDialog {
        public StoreEditDialog(JFrame parent, int row) {
            super(parent, "Edit Store", true);
            setSize(400, 400);
            setLocationRelativeTo(parent);
            JPanel panel = new JPanel(new GridLayout(0,2,8,8));
            String[] fields = {"Day of Week", "Category", "Category Code", "Category Desc", "Has Restriction Hour", "Start Hour", "End Hour"};
            Object[] values = new Object[fields.length];
            for (int i = 0; i < fields.length; i++) {
                values[i] = tableModel.getValueAt(row, i+1);
            }
            JTextField dayField = new JTextField(values[0].toString());
            JTextField catField = new JTextField(values[1].toString());
            JTextField codeField = new JTextField(values[2].toString());
            JTextField descField = new JTextField(values[3].toString());
            JCheckBox restrictBox = new JCheckBox("Has Restriction Hour", (Boolean)values[4]);
            JTextField startField = new JTextField(values[5].toString());
            JTextField endField = new JTextField(values[6].toString());
            panel.add(new JLabel("Day of Week")); panel.add(dayField);
            panel.add(new JLabel("Category")); panel.add(catField);
            panel.add(new JLabel("Category Code")); panel.add(codeField);
            panel.add(new JLabel("Category Desc")); panel.add(descField);
            panel.add(new JLabel("Has Restriction Hour")); panel.add(restrictBox);
            panel.add(new JLabel("Start Hour")); panel.add(startField);
            panel.add(new JLabel("End Hour")); panel.add(endField);
            JButton save = new JButton("Save");
            save.addActionListener(e -> {
                tableModel.setValueAt(dayField.getText(), row, 1);
                tableModel.setValueAt(catField.getText(), row, 2);
                tableModel.setValueAt(Integer.parseInt(codeField.getText()), row, 3);
                tableModel.setValueAt(descField.getText(), row, 4);
                tableModel.setValueAt(restrictBox.isSelected(), row, 5);
                tableModel.setValueAt(Integer.parseInt(startField.getText()), row, 6);
                tableModel.setValueAt(Integer.parseInt(endField.getText()), row, 7);
                RestrictionHoursData.STORE_RESTRICTIONS.set(row, new RestrictionHoursData.StoreRestriction(
                    (int)tableModel.getValueAt(row, 0),
                    dayField.getText(),
                    catField.getText(),
                    Integer.parseInt(codeField.getText()),
                    descField.getText(),
                    restrictBox.isSelected(),
                    Integer.parseInt(startField.getText()),
                    Integer.parseInt(endField.getText())
                ));
                dispose();
            });
            panel.add(save);
            add(panel);
        }
    }

    // Dialog for bulk edit
    class BulkEditDialog extends JDialog {
        public BulkEditDialog(JFrame parent) {
            super(parent, "Bulk Edit Restriction Hours", true);
            setSize(450, 350);
            setLocationRelativeTo(parent);
            JPanel panel = new JPanel(new GridLayout(0,2,8,8));

            // Store selection
            JLabel storeLabel = new JLabel("Store IDs (comma separated, blank=all):");
            JTextField storeField = new JTextField();
            panel.add(storeLabel); panel.add(storeField);

            // Day selection
            JLabel dayLabel = new JLabel("Day (blank=all):");
            JTextField dayField = new JTextField();
            panel.add(dayLabel); panel.add(dayField);

            JTextField startField = new JTextField();
            JTextField endField = new JTextField();
            JCheckBox restrictBox = new JCheckBox("Has Restriction Hour");
            panel.add(new JLabel("Start Hour")); panel.add(startField);
            panel.add(new JLabel("End Hour")); panel.add(endField);
            panel.add(new JLabel("Has Restriction Hour")); panel.add(restrictBox);

            JButton apply = new JButton("Apply");
            apply.addActionListener(e -> {
                String[] storeIds = storeField.getText().trim().isEmpty() ? null : storeField.getText().split(",");
                String day = dayField.getText().trim();
                for (int i = 0; i < tableModel.getRowCount(); i++) {
                    boolean matchStore = true, matchDay = true;
                    if (storeIds != null) {
                        matchStore = false;
                        for (String id : storeIds) {
                            if (id.trim().equals(String.valueOf(tableModel.getValueAt(i, 0)))) {
                                matchStore = true;
                                break;
                            }
                        }
                    }
                    if (!day.isEmpty()) {
                        matchDay = day.equalsIgnoreCase(String.valueOf(tableModel.getValueAt(i, 1)));
                    }
                    if (matchStore && matchDay) {
                        if (!startField.getText().isEmpty())
                            tableModel.setValueAt(Integer.parseInt(startField.getText()), i, 6);
                        if (!endField.getText().isEmpty())
                            tableModel.setValueAt(Integer.parseInt(endField.getText()), i, 7);
                        tableModel.setValueAt(restrictBox.isSelected(), i, 5);
                        RestrictionHoursData.StoreRestriction r = RestrictionHoursData.STORE_RESTRICTIONS.get(i);
                        RestrictionHoursData.STORE_RESTRICTIONS.set(i, new RestrictionHoursData.StoreRestriction(
                            r.storeId, r.dayOfWeek, r.category, r.categoryCode, r.categoryDesc,
                            restrictBox.isSelected(),
                            startField.getText().isEmpty() ? r.startHour : Integer.parseInt(startField.getText()),
                            endField.getText().isEmpty() ? r.endHour : Integer.parseInt(endField.getText())
                        ));
                    }
                }
                dispose();
            });
            panel.add(apply);
            add(panel);
        }
    }

    // Dialog for adding a new store
    class AddStoreDialog extends JDialog {
        public AddStoreDialog(JFrame parent) {
            super(parent, "Add New Store", true);
            setSize(400, 400);
            setLocationRelativeTo(parent);
            JPanel panel = new JPanel(new GridLayout(0,2,8,8));
            JTextField idField = new JTextField();
            JTextField dayField = new JTextField();
            JTextField catField = new JTextField("ALCOHOL");
            JTextField codeField = new JTextField();
            JTextField descField = new JTextField();
            JCheckBox restrictBox = new JCheckBox("Has Restriction Hour");
            JTextField startField = new JTextField();
            JTextField endField = new JTextField();
            panel.add(new JLabel("Store ID")); panel.add(idField);
            panel.add(new JLabel("Day of Week")); panel.add(dayField);
            panel.add(new JLabel("Category")); panel.add(catField);
            panel.add(new JLabel("Category Code")); panel.add(codeField);
            panel.add(new JLabel("Category Desc")); panel.add(descField);
            panel.add(new JLabel("Has Restriction Hour")); panel.add(restrictBox);
            panel.add(new JLabel("Start Hour")); panel.add(startField);
            panel.add(new JLabel("End Hour")); panel.add(endField);
            JButton addBtn = new JButton("Add");
            addBtn.addActionListener(e -> {
                int storeId = Integer.parseInt(idField.getText());
                String dayOfWeek = dayField.getText();
                String category = catField.getText();
                int categoryCode = Integer.parseInt(codeField.getText());
                String categoryDesc = descField.getText();
                boolean hasRestrictionHour = restrictBox.isSelected();
                int startHour = Integer.parseInt(startField.getText());
                int endHour = Integer.parseInt(endField.getText());
                RestrictionHoursData.StoreRestriction newStore = new RestrictionHoursData.StoreRestriction(
                    storeId, dayOfWeek, category, categoryCode, categoryDesc, hasRestrictionHour, startHour, endHour
                );
                RestrictionHoursData.STORE_RESTRICTIONS.add(newStore);
                tableModel.addRow(new Object[]{
                    storeId, dayOfWeek, category, categoryCode, categoryDesc, hasRestrictionHour, startHour, endHour
                });
                dispose();
            });
            panel.add(addBtn);
            add(panel);
        }
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new RestrictionHoursUI().setVisible(true));
    }
}

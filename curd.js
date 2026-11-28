const express = require('express');
const bodyParser = require('body-parser');
const connection = require('./connect');
const cors=require('cors');

const app = express();

app.use(bodyParser.json());

app.use(cors())

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send('Username and password required');
  }

  const query = 'SELECT * FROM staff WHERE username = ? AND password = ?';

  connection.query(query, [username, password], (err, results) => {
    if (err) {
      console.error('Error during login:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(401).send('Invalid username or password');
    }

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: results[0].id,
        username: results[0].username
      }
    });
  });
});

// Create a staff member
app.post('/staff', (req, res) => {
  const { staff_name, username, password, phone } = req.body;
  const query = 'INSERT INTO staff (staff_name, username, password, phone) VALUES (?, ?, ?, ?)';

  connection.query(query, [staff_name, username, password, phone], (err, results) => {
    if (err) {
      console.error('Error inserting staff member:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Staff member created',
      staff_id: results.insertId
    });
  });
});

// Read all staff members
app.get('/staff', (req, res) => {
  const query = 'SELECT * FROM staff';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching staff members:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single staff member by staff_id
app.get('/staff/:staff_id', (req, res) => {
  const { staff_id } = req.params;
  const query = 'SELECT * FROM staff WHERE staff_id = ?';

  connection.query(query, [staff_id], (err, results) => {
    if (err) {
      console.error('Error fetching staff member:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Staff member not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update a staff member
app.put('/staff/:staff_id', (req, res) => {
  const { staff_id } = req.params;
  const { staff_name, username, password, phone } = req.body;
  const query = 'UPDATE staff SET staff_name = ?, username = ?, password = ?, phone = ? WHERE staff_id = ?';

  connection.query(query, [staff_name, username, password, phone, staff_id], (err, results) => {
    if (err) {
      console.error('Error updating staff member:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT staff_id FROM staff WHERE staff_id = ?', [staff_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking staff member:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Staff member not found');
        }

        res.status(200).send('Staff member unchanged');
      });
      return;
    }

    res.status(200).send('Staff member updated');
  });
});

// Delete a staff member
app.delete('/staff/:staff_id', (req, res) => {
  const { staff_id } = req.params;
  const query = 'DELETE FROM staff WHERE staff_id = ?';

  connection.query(query, [staff_id], (err, results) => {
    if (err) {
      console.error('Error deleting staff member:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Staff member not found');
    }

    res.status(200).send('Staff member deleted');
  });
});

// Create a menu item
app.post('/menu', (req, res) => {
  const { item_name, category, price } = req.body;
  const query = 'INSERT INTO menu (item_name, category, price) VALUES (?, ?, ?)';

  connection.query(query, [item_name, category, price], (err, results) => {
    if (err) {
      console.error('Error inserting menu item:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Menu item created',
      item_id: results.insertId
    });
  });
});

// Read all menu items
app.get('/menu', (req, res) => {
  const query = 'SELECT * FROM menu';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching menu items:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single menu item by item_id
app.get('/menu/:item_id', (req, res) => {
  const { item_id } = req.params;
  const query = 'SELECT * FROM menu WHERE item_id = ?';

  connection.query(query, [item_id], (err, results) => {
    if (err) {
      console.error('Error fetching menu item:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Menu item not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update a menu item
app.put('/menu/:item_id', (req, res) => {
  const { item_id } = req.params;
  const { item_name, category, price } = req.body;
  const query = 'UPDATE menu SET item_name = ?, category = ?, price = ? WHERE item_id = ?';

  connection.query(query, [item_name, category, price, item_id], (err, results) => {
    if (err) {
      console.error('Error updating menu item:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT item_id FROM menu WHERE item_id = ?', [item_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking menu item:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Menu item not found');
        }

        res.status(200).send('Menu item unchanged');
      });
      return;
    }

    res.status(200).send('Menu item updated');
  });
});

// Delete a menu item
app.delete('/menu/:item_id', (req, res) => {
  const { item_id } = req.params;
  const query = 'DELETE FROM menu WHERE item_id = ?';

  connection.query(query, [item_id], (err, results) => {
    if (err) {
      console.error('Error deleting menu item:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Menu item not found');
    }

    res.status(200).send('Menu item deleted');
  });
});

// Create a customer
app.post('/customers', (req, res) => {
  const { customer_name, phone, table_no } = req.body;
  const query = 'INSERT INTO customers (customer_id,customer_name, phone, table_no) VALUES (0,?, ?, ?)';

  connection.query(query, [customer_name, phone, table_no], (err, results) => {
    if (err) {
      console.error('Error inserting customer:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Customer created',
      customers_id: results.insertId
    });
  });
});

// Read all customers
app.get('/customers', (req, res) => {
  const query = 'SELECT * FROM customers';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching customers:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single customer by customer_id
app.get('/customers/:customer_id', (req, res) => {
  const { customer_id } = req.params;
  const query = 'SELECT * FROM customers WHERE customer_id = ?';

  connection.query(query, [customer_id], (err, results) => {
    if (err) {
      console.error('Error fetching customer:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Customer not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update a customer
app.put('/customers/:customer_id', (req, res) => {
  const { customer_id } = req.params;
  const { customer_name, phone, table_no } = req.body;
  const query = 'UPDATE customers SET customer_name = ?, phone = ?, table_no = ? WHERE customer_id = ?';

  connection.query(query, [customer_name, phone, table_no, customer_id], (err, results) => {
    if (err) {
      console.error('Error updating customer:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT customer_id FROM customers WHERE customer_id = ?', [customer_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking customer:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Customer not found');
        }

        res.status(200).send('Customer unchanged');
      });
      return;
    }

    res.status(200).send('Customer updated');
  });
});

// Delete a customer
app.delete('/customers/:customer_id', (req, res) => {
  const { customer_id } = req.params;
  const query = 'DELETE FROM customers WHERE customer_id = ?';

  connection.query(query, [customer_id], (err, results) => {
    if (err) {
      console.error('Error deleting customer:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Customer not found');
    }

    res.status(200).send('Customer deleted');
  });
});

// Create an order
app.post('/orders', (req, res) => {
  const { customer_id, table_no, order_date, order_status, total_amount } = req.body;
  const query = 'INSERT INTO orders (customer_id, table_no, order_date, order_status, total_amount) VALUES (?, ?, ?, ?, ?)';

  connection.query(query, [customer_id, table_no, order_date, order_status, total_amount], (err, results) => {
    if (err) {
      console.error('Error inserting order:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Order created',
      order_id: results.insertId
    });
  });
});

app.put('/orders/:order_id/complete', (req, res) => {
  const orderId = req.params.order_id;

  const query =
    'UPDATE orders SET order_status = ? WHERE order_id = ?';

  connection.query(
    query,
    ['Completed', orderId],
    (err, results) => {

      if (err) {
        console.error('Error completing order:', err);
        return res.status(500).send('Server error');
      }

      if (results.affectedRows === 0) {
        return res.status(404).send('Order not found');
      }

      res.json({
        message: 'Order completed',
        order_id: orderId
      });
    }
  );
});

// Read all orders
app.get('/orders', (req, res) => {
  const query = 'SELECT * FROM orders';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching orders:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single order by order_id
app.get('/orders/:order_id', (req, res) => {
  const { order_id } = req.params;
  const query = 'SELECT * FROM orders WHERE order_id = ?';

  connection.query(query, [order_id], (err, results) => {
    if (err) {
      console.error('Error fetching order:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Order not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update an order
app.put('/orders/:order_id', (req, res) => {
  const { order_id } = req.params;
  const { customer_id, table_no, order_date, order_status, total_amount } = req.body;
  const query = 'UPDATE orders SET customer_id = ?, table_no = ?, order_date = ?, order_status = ?, total_amount = ? WHERE order_id = ?';

  connection.query(query, [customer_id, table_no, order_date, order_status, total_amount, order_id], (err, results) => {
    if (err) {
      console.error('Error updating order:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT order_id FROM orders WHERE order_id = ?', [order_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking order:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Order not found');
        }

        res.status(200).send('Order unchanged');
      });
      return;
    }

    res.status(200).send('Order updated');
  });
});

// Delete an order
app.delete('/orders/:order_id', (req, res) => {
  const { order_id } = req.params;
  const query = 'DELETE FROM orders WHERE order_id = ?';

  connection.query(query, [order_id], (err, results) => {
    if (err) {
      console.error('Error deleting order:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Order not found');
    }

    res.status(200).send('Order deleted');
  });
});

// Create an order detail
app.post('/order-details', (req, res) => {
  const { order_detail_id, order_id, item_id, quantity, price, subtotal } = req.body;
  const query = 'INSERT INTO order_details (order_detail_id, order_id, item_id, quantity, price, subtotal) VALUES (0, ?, ?, ?, ?, ?)';

  connection.query(query, [ order_detail_id, order_id, item_id, quantity, price, subtotal], (err, results) => {
    if (err) {
      console.error('Error inserting order detail:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Order detail created',
      order_detail_id: results.insertId
    });
  });
});

// Read all order details
app.get('/order-details', (req, res) => {
  const query = 'SELECT * FROM order_details';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching order details:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single order detail by order_detail_id
app.get('/order-details/:order_detail_id', (req, res) => {
  const { order_detail_id } = req.params;
  const query = 'SELECT * FROM order_details WHERE order_detail_id = ?';

  connection.query(query, [order_detail_id], (err, results) => {
    if (err) {
      console.error('Error fetching order detail:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Order detail not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update an order detail
app.put('/order-details/:order_detail_id', (req, res) => {
  const { order_detail_id } = req.params;
  const { order_id, item_id, quantity, price, subtotal } = req.body;
  const query = 'UPDATE order_details SET order_id = ?, item_id = ?, quantity = ?, price = ?, subtotal = ? WHERE order_detail_id = ?';

  connection.query(query, [order_id, item_id, quantity, price, subtotal, order_detail_id], (err, results) => {
    if (err) {
      console.error('Error updating order detail:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT order_detail_id FROM order_details WHERE order_detail_id = ?', [order_detail_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking order detail:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Order detail not found');
        }

        res.status(200).send('Order detail unchanged');
      });
      return;
    }

    res.status(200).send('Order detail updated');
  });
});

// Delete an order detail
app.delete('/order-details/:order_detail_id', (req, res) => {
  const { order_detail_id } = req.params;
  const query = 'DELETE FROM order_details WHERE order_detail_id = ?';

  connection.query(query, [order_detail_id], (err, results) => {
    if (err) {
      console.error('Error deleting order detail:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Order detail not found');
    }

    res.status(200).send('Order detail deleted');
  });
});

// Create a payment
app.post('/payments', (req, res) => {
  const { order_id, payment_method, amount, payment_status, payment_date } = req.body;
  const query = 'INSERT INTO payments (order_id, payment_method, amount, payment_status, payment_date) VALUES (?, ?, ?, ?, ?)';

  connection.query(query, [order_id, payment_method, amount, payment_status, payment_date], (err, results) => {
    if (err) {
      console.error('Error inserting payment:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Payment created',
      payment_id: results.insertId
    });
  });
});

// Read all payments
app.get('/payments', (req, res) => {
  const query = 'SELECT * FROM payments';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching payments:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single payment by payment_id
app.get('/payments/:payment_id', (req, res) => {
  const { payment_id } = req.params;
  const query = 'SELECT * FROM payments WHERE payment_id = ?';

  connection.query(query, [payment_id], (err, results) => {
    if (err) {
      console.error('Error fetching payment:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Payment not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update a payment
app.put('/payments/:payment_id', (req, res) => {
  const { payment_id } = req.params;
  const { order_id, payment_method, amount, payment_status, payment_date } = req.body;
  const query = 'UPDATE payments SET order_id = ?, payment_method = ?, amount = ?, payment_status = ?, payment_date = ? WHERE payment_id = ?';

  connection.query(query, [order_id, payment_method, amount, payment_status, payment_date, payment_id], (err, results) => {
    if (err) {
      console.error('Error updating payment:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT payment_id FROM payments WHERE payment_id = ?', [payment_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking payment:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Payment not found');
        }

        res.status(200).send('Payment unchanged');
      });
      return;
    }

    res.status(200).send('Payment updated');
  });
});

// Delete a payment
app.delete('/payments/:payment_id', (req, res) => {
  const { payment_id } = req.params;
  const query = 'DELETE FROM payments WHERE payment_id = ?';

  connection.query(query, [payment_id], (err, results) => {
    if (err) {
      console.error('Error deleting payment:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Payment not found');
    }

    res.status(200).send('Payment deleted');
  });
});
// Get occupied tables
app.get('/tables/status', (req, res) => {

  const query = `
    SELECT DISTINCT table_no
    FROM orders
    WHERE order_status IN ('Pending', 'Preparing', 'Served')
  `;

  connection.query(query, (err, results) => {

    if (err) {
      console.error('Error fetching table status:', err);
      return res.status(500).json({
        error: 'Server error'
      });
    }

    const occupiedTables = results.map(row => row.table_no);

    res.status(200).json({
      occupiedTables: occupiedTables
    });
  });
});

// Start the server
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
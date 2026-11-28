const express = require('express');
const bodyParser = require('body-parser');
const connection = require('./connect');
const cors=require('cors');

const app = express();

app.use(bodyParser.json());

app.use(cors())

app.post('/order', (req, res) => {
  const {item_name, price, category} = req.body;
  const query = 'INSERT INTO menu_items (item_id,item_name,price,category) VALUES (0,?, ?, ?)';
  connection.query(query, [item_name, price, category], (err, results) => {
    if (err) {
      console.error('Error inserting menu item:', err);
      res.status(500).send('Server error');
    } else {
      res.status(201).send('Menu item created');
    }
  });
});

app.post('/login', (req, res) => {
  const { uname, password } = req.body;

  if (!uname || !password) {
    return res.status(400).send('Username and password required');
  }

  const query = 'SELECT * FROM customers WHERE uname = ? AND password = ?';

  connection.query(query, [uname, password], (err, results) => {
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
        uname: results[0].uname
      }
    });
  });
});


// Read all menu items
app.get('/order', (req, res) => {
  const query = 'SELECT * FROM menu_items';
  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching menu items:', err);
      res.status(500).send('Server error');
    } else {
      res.status(200).json(results);
    }
  });
});

// Read a single menu item by item_id
app.get('/order/:item_id', (req, res) => {
  const { item_id } = req.params;
  const query = 'SELECT * FROM menu_items WHERE item_id = ?';
  connection.query(query, [item_id], (err, results) => {
    if (err) {
      console.error('Error fetching menu item :', err);
      res.status(500).send('Server error');
    } else if (results.length === 0) {
      res.status(404).send('Menu item not found');
    } else {
      res.status(200).json(results[0]);
    }
  });
});

// Update a menu item 
app.put('/order/:item_id', (req, res) => {
  const { item_id } = req.params;
  const { item_name, price, category } = req.body;
  console.log('Updating menu item:', { item_id, item_name, price, category });
  const query = 'UPDATE menu_items SET item_name = ?, price = ?, category = ? WHERE item_id = ?';
  console.log('Executing query:', query, [item_name, price, category, item_id]);
  connection.query(query, [item_name, price, category, item_id], (err, results) => {
    if (err) {
      console.error('Error updating menu item:', err);
      res.status(500).send('Server error');
    } else if (results.affectedRows === 0) {
      connection.query('SELECT item_id FROM menu_items WHERE item_id = ?', [item_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking menu item:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Menu item not found');
        }

        res.status(200).send('Menu item unchanged');
      });
    } else {
      res.status(200).send('Menu item updated');
    }
  });
});

// Delete a menu item
app.delete('/order/:item_id', (req, res) => {
  const { item_id } = req.params;
  const query = 'DELETE FROM menu_items WHERE item_id = ?';
  connection.query(query, [item_id], (err, results) => {
    if (err) {
      console.error('Error deleting menu item:', err);
      res.status(500).send('Server error');
    } else if (results.affectedRows === 0) {
      res.status(404).send('Menu item not found');
    } else {
      res.status(200).send('Menu item deleted');
    }
  });
});

app.post('/customers', (req, res) => {
  const { customer_id,full_name, email, password, phone, address } = req.body;
  const query = 'INSERT INTO customers (customer_id,full_name,email,password,phone,address) VALUES (0,?, ?, ?, ?, ?)';

  connection.query(query, [customer_id,full_name, email, password, phone, address], (err, results) => {
    if (err) {
      console.error('Error inserting customer:', err);
      return res.status(500).send('Server error');
    }
    res.status(201).json({
      message: 'Customer created',
      customer_id: results.insertId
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
  const { full_name, email, password, phone, address } = req.body;
  const query = 'UPDATE customers SET full_name = ?, email = ?, password = ?, phone = ?, address = ? WHERE customer_id = ?';

  connection.query(query, [full_name, email, password, phone, address, customer_id], (err, results) => {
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
  const { customer_id, order_date, status, total_amount, payment_status } = req.body;
  const query = 'INSERT INTO orders (customer_id, order_date, status, total_amount, payment_status) VALUES (?,?,?,?,?)';

  connection.query(query, [customer_id, order_date, status, total_amount, payment_status], (err, results) => {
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
  const { customer_id, order_date, status, payment_status } = req.body;
  const query = 'UPDATE orders SET customer_id = ?, order_date = ?, status = ?, payment_status = ? WHERE order_id = ?';

  connection.query(query, [customer_id, order_date, status, payment_status, order_id], (err, results) => {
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

// Create an order item
app.post('/order-items', (req, res) => {
  const { order_id, item_id, quantity, price } = req.body;
  const query = 'INSERT INTO order_items (order_id, item_id, quantity, price) VALUES (?, ?, ?, ?)';

  connection.query(query, [order_id, item_id, quantity, price], (err, results) => {
    if (err) {
      console.error('Error inserting order item:', err);
      return res.status(500).send('Server error');
    }

    res.status(201).json({
      message: 'Order item created',
      order_item_id: results.insertId
    });
  });
});

// Read all order items
app.get('/order-items', (req, res) => {
  const query = 'SELECT * FROM order_items';

  connection.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching order items:', err);
      return res.status(500).send('Server error');
    }

    res.status(200).json(results);
  });
});

// Read a single order item by order_item_id
app.get('/order-items/:order_item_id', (req, res) => {
  const { order_item_id } = req.params;
  const query = 'SELECT * FROM order_items WHERE order_item_id = ?';

  connection.query(query, [order_item_id], (err, results) => {
    if (err) {
      console.error('Error fetching order item:', err);
      return res.status(500).send('Server error');
    }

    if (results.length === 0) {
      return res.status(404).send('Order item not found');
    }

    res.status(200).json(results[0]);
  });
});

// Update an order item
app.put('/order-items/:order_item_id', (req, res) => {
  const { order_item_id } = req.params;
  const { order_id, item_id, quantity, price } = req.body;
  const query = 'UPDATE order_items SET order_id = ?, item_id = ?, quantity = ?, price = ? WHERE order_item_id = ?';

  connection.query(query, [order_id, item_id, quantity, price, order_item_id], (err, results) => {
    if (err) {
      console.error('Error updating order item:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      connection.query('SELECT order_item_id FROM order_items WHERE order_item_id = ?', [order_item_id], (lookupErr, rows) => {
        if (lookupErr) {
          console.error('Error checking order item:', lookupErr);
          return res.status(500).send('Server error');
        }

        if (rows.length === 0) {
          return res.status(404).send('Order item not found');
        }

        res.status(200).send('Order item unchanged');
      });
      return;
    }

    res.status(200).send('Order item updated');
  });
});

// Delete an order item
app.delete('/order-items/:order_item_id', (req, res) => {
  const { order_item_id } = req.params;
  const query = 'DELETE FROM order_items WHERE order_item_id = ?';

  connection.query(query, [order_item_id], (err, results) => {
    if (err) {
      console.error('Error deleting order item:', err);
      return res.status(500).send('Server error');
    }

    if (results.affectedRows === 0) {
      return res.status(404).send('Order item not found');
    }

    res.status(200).send('Order item deleted');
  });
});

// Start the server
const PORT = 8000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
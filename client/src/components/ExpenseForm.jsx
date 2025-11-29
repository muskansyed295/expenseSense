import React, { useState } from 'react'; 
import { addExpenseRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  TextField,
  Button,
  Grid,
  MenuItem,
  CircularProgress,
  Typography
} from '@mui/material';

export default function ExpenseForm({ onAdded }) {
  const { token } = useAuth();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [merchant, setMerchant] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(''); // optional
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append('amount', amount);
      fd.append('date', date);
      fd.append('merchant', merchant);
      fd.append('description', description);
      // only append category if user selected one
      if (category) fd.append('category', category);
      if (receipt) fd.append('receipt', receipt);

      const res = await addExpenseRequest(fd, token);
      if (res._id) {
        setAmount('');
        setMerchant('');
        setDescription('');
        setCategory('');
        setReceipt(null);
        onAdded && onAdded(res);
      } else {
        alert(res.message || 'Add failed');
      }
    } catch (err) {
      console.error(err);
      alert('Add error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <TextField
            label="Amount"
            type="number"
            fullWidth
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            label="Date"
            type="date"
            fullWidth
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            required
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Merchant"
            fullWidth
            value={merchant}
            onChange={(e) => setMerchant(e.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            label="Description"
            fullWidth
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            select
            label="Category (optional)"
            fullWidth
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <MenuItem value="">Auto-classify</MenuItem>
            {['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Health', 'Other'].map((cat) => (
              <MenuItem key={cat} value={cat}>{cat}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="outlined"
            component="label"
            fullWidth
          >
            Upload Receipt
            <input type="file" hidden onChange={e => setReceipt(e.target.files[0])} />
          </Button>
          {receipt && (
            <Typography variant="caption" display="block" mt={1}>
              Selected: {receipt.name}
            </Typography>
          )}
        </Grid>
        <Grid item xs={12}>
          <Button
            variant="contained"
            color="primary"
            fullWidth
            type="submit"
            disabled={loading}
            startIcon={loading && <CircularProgress size={18} />}
          >
            {loading ? 'Adding...' : 'Add Expense'}
          </Button>
        </Grid>
      </Grid>
    </form>
  );
}

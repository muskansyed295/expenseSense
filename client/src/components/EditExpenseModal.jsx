import React, { useEffect, useState } from 'react';
import { updateExpenseRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Grid,
  Typography,
  CircularProgress
} from '@mui/material';

export default function EditExpenseModal({ expense, onClose, onUpdated }) {
  const { token } = useAuth();
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [merchant, setMerchant] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expense) {
      setAmount(expense.amount || '');
      setDate(expense.date ? new Date(expense.date).toISOString().slice(0, 10) : '');
      setMerchant(expense.merchant || '');
      setDescription(expense.description || '');
      setCategory(expense.category || 'Uncategorized');
      setReceipt(null);
    }
  }, [expense]);

  if (!expense) return null;

  const submit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const updated = {
      amount,
      date,
      merchant,
      description,
      category
    };

    const res = await updateExpenseRequest(expense._id, updated, token);

    if (res._id) {
      onUpdated && onUpdated(res);
    } else {
      alert(res.message || "Update failed");
    }
  } catch (err) {
    console.error(err);
    alert("Update error");
  } finally {
    setLoading(false);
  }
};

  return (
    <Dialog open={Boolean(expense)} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Edit Expense</DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Amount"
              fullWidth
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              variant="outlined"
              type="number"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Date"
              fullWidth
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Merchant"
              fullWidth
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Description"
              fullWidth
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              select
              label="Category"
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              variant="outlined"
            >
              {['Uncategorized','Food','Shopping','Travel','Bills','Health','Education','Entertainment','Other'].map((cat) => (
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
            {expense.receiptUrl && (
              <Typography variant="caption" display="block" mt={1}>
                Current: <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}${expense.receiptUrl}`} target="_blank" rel="noreferrer" style={{ color:'#3b82f6' }}>view</a>
              </Typography>
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="secondary" variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={submit}
          variant="contained"
          color="primary"
          disabled={loading}
          startIcon={loading && <CircularProgress size={18} />}
        >
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

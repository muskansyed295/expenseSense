import React, { useEffect, useState } from 'react';
import { getExpensesRequest, deleteExpenseRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Typography,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

export default function ExpenseList({ onEdit, refreshTrigger }) {
  const { token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getExpensesRequest(token);
      setItems(res.items || []);
    } catch (err) {
      console.error(err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    }, [refreshTrigger]);

  const doDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpenseRequest(id, token);
      setItems(prev => prev.filter(x => x._id !== id));
    } catch (err) {
      alert('Delete failed');
    }
  };

  if (loading) return (
    <Paper sx={{ p: 3, textAlign: 'center' }}>
      <CircularProgress />
    </Paper>
  );

  return (
    <TableContainer component={Paper} sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Recent Expenses
      </Typography>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Date</TableCell>
            <TableCell>Merchant</TableCell>
            <TableCell>Amount</TableCell>
            <TableCell>Category</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} align="center">
                No expenses
              </TableCell>
            </TableRow>
          )}
          {items.map(it => (
            <TableRow key={it._id}>
              <TableCell>{new Date(it.date).toLocaleDateString()}</TableCell>
              <TableCell>{it.merchant || '-'}</TableCell>
              <TableCell>{it.amount}</TableCell>
              <TableCell>{it.category}</TableCell>
              <TableCell align="center">
                <Tooltip title="Edit">
                  <IconButton color="primary" onClick={() => onEdit && onEdit(it)}>
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton color="error" onClick={() => doDelete(it._id)}>
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

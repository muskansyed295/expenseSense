import React, { useState, useCallback } from 'react';
import Header from '../components/Header';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import EditExpenseModal from '../components/EditExpenseModal';
import ChartSummary from '../components/ChartSummary';
import { Box, Grid, Card, CardContent, Typography } from '@mui/material';

export default function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [editing, setEditing] = useState(null);

  const onAdded = useCallback(() => setRefreshKey(k => k + 1), []);
  const onEditClick = useCallback((expense) => setEditing(expense), []);
  const onUpdated = useCallback(() => { 
    setEditing(null); 
    setRefreshKey(k => k + 1); 
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #d8b4fe 0%, #fbcfe8 50%, #c4b5fd 100%)',
        p: 2,
      }}
    >
      <Header />

      <Box sx={{ maxWidth: '1200px', mx: 'auto', mt: 4 }}>
        <Grid container spacing={4}>
          
          <Grid item xs={12} md={4}>
            <Card sx={{
              borderRadius: 3, background: 'rgba(255,255,255,0.4)',
              backdropFilter: 'blur(8px)', boxShadow: 6, p: 3
            }}>
              <CardContent>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', color: '#7c3aed' }}>
                  Add Expense
                </Typography>
                <ExpenseForm onAdded={onAdded} />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Card sx={{
              borderRadius: 3, background: 'rgba(255,255,255,0.4)',
              backdropFilter: 'blur(8px)', boxShadow: 6, p: 3
            }}>
              <CardContent>
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 'bold', color: '#db2777' }}>
                  Your Expenses
                </Typography>
                
                {/* FIXED — removed key */}
                <ExpenseList 
                  refreshTrigger={refreshKey} 
                  onEdit={onEditClick}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Box sx={{ mt: 5 }}>
          <Card sx={{
            borderRadius: 3, background: 'rgba(255,255,255,0.4)',
            backdropFilter: 'blur(8px)', boxShadow: 6, p: 3
          }}>
            <CardContent>
              <ChartSummary refreshTrigger={refreshKey} />
            </CardContent>
          </Card>
        </Box>

        {editing && (
          <EditExpenseModal
            expense={editing}
            onClose={() => setEditing(null)}
            onUpdated={onUpdated}
          />
        )}
      </Box>
    </Box>
  );
}

import React, { useEffect, useState } from 'react';
import { getExpensesSummaryRequest, getExpensesRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
} from 'chart.js';
import { Box, Grid, Typography } from '@mui/material';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement);

export default function ChartSummary({ refreshTrigger = 0 }) {
  const { token } = useAuth();
  const [catData, setCatData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setError(null);

      // FIRST TRY: backend aggregated summary
      try {
        const res = await getExpensesSummaryRequest(token);
        console.log('summary response', res)
        const cats = (res.byCategory || []).map(c => ({
          label: c.category || "uncategorized",
          value: c.total || 0
        }));
        setCatData(cats.length ? {
          labels: cats.map(c => c.label),
          data: cats.map(c => c.value)
        } : null);

        const months = res.monthly || [];
        setMonthlyData(months.length ? {
          labels: months.map(m => m.month),
          data: months.map(m => m.total)
        } : null);

        return; // success → skip fallback
      } catch (e) {
        console.warn("Summary API failed → fallback", e);
      }

      // SECOND TRY: fallback — aggregate client side
      try {
        const resp = await getExpensesRequest(token);
        const items = resp.items || [];

        const cats = {};
        const months = {};

        items.forEach(it => {
          const c = it.category?.trim() || "Uncategorized";
          cats[c] = (cats[c] || 0) + Number(it.amount || 0);

          const m = it.date ? new Date(it.date).toISOString().slice(0, 7) : null;
          if (m) months[m] = (months[m] || 0) + Number(it.amount || 0);
        });

        const catKeys = Object.keys(cats);
        setCatData(catKeys.length ? {
          labels: catKeys,
          data: catKeys.map(k => cats[k])
        } : null);

        const sortedMonths = Object.keys(months).sort();
        setMonthlyData(sortedMonths.length ? {
          labels: sortedMonths,
          data: sortedMonths.map(k => months[k])
        } : null);

      } catch (e) {
        setError(e.message || "Failed to load analytics");
        setCatData(null);
        setMonthlyData(null);
      }
    };

    load();
  }, [token, refreshTrigger]);

  return (
    <Grid container spacing={4}>
      {error && (
        <Grid item xs={12}>
          <Typography color="error">{error}</Typography>
        </Grid>
      )}

      {catData && (
        <Grid item xs={12} md={6}>
          <Pie
            data={{
              labels: catData.labels,
              datasets: [{
                data: catData.data,
                backgroundColor: [
                  "#f87171", "#fb923c", "#facc15",
                  "#34d399", "#60a5fa", "#a78bfa", "#f472b6"
                ]
              }]
            }}
          />
        </Grid>
      )}

      {monthlyData && (
        <Grid item xs={12} md={6}>
          <Line
            data={{
              labels: monthlyData.labels,
              datasets: [{
                label: "Monthly Spending",
                data: monthlyData.data,
                borderColor: "#6366f1",
                backgroundColor: "#6366f1",
                tension: 0.3
              }]
            }}
          />
        </Grid>
      )}

      {!catData && !monthlyData && !error && (
        <Grid item xs={12}>
          <Typography>No analytics data to display.</Typography>
        </Grid>
      )}
    </Grid>
  );
}

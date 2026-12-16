"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const REVENUE_TREND = [
  { day: "Mon", roomRev: 142000, diningRev: 48500 },
  { day: "Tue", roomRev: 168000, diningRev: 54200 },
  { day: "Wed", roomRev: 154000, diningRev: 61800 },
  { day: "Thu", roomRev: 196000, diningRev: 72400 },
  { day: "Fri", roomRev: 265000, diningRev: 94100 },
  { day: "Sat", roomRev: 348000, diningRev: 128500 },
  { day: "Sun", roomRev: 312000, diningRev: 112000 },
];

const MONTHLY_DATA = [
  { month: "Jul", revenue: 2850000 },
  { month: "Aug", revenue: 3180000 },
  { month: "Sep", revenue: 3420000 },
  { month: "Oct", revenue: 4650000 },
  { month: "Nov", revenue: 5480000 },
  { month: "Dec", revenue: 6120000 },
];

const ROOM_STATUS_DATA = [
  { name: "Checked In", value: 21, color: "#10B981" },
  { name: "Available", value: 6, color: "#38BDF8" },
  { name: "Reserved", value: 3, color: "#F59E0B" },
  { name: "Cleaning", value: 2, color: "#F43F5E" },
];

const CHANNEL_MIX_DATA = [
  { name: "Direct TapServe (0% Fee)", value: 62, color: "#F59E0B" },
  { name: "MakeMyTrip / Goibibo", value: 18, color: "#38BDF8" },
  { name: "Booking.com", value: 12, color: "#10B981" },
  { name: "Wedding / Walk-in", value: 8, color: "#C6A65A" },
];

const DARK_TOOLTIP = {
  backgroundColor: "#161922",
  border: "1px solid #242936",
  borderRadius: "12px",
  color: "#F8FAFC",
  fontSize: "12px",
};

export function RevenueAreaChart() {
  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={REVENUE_TREND} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.42} />
              <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10B981" stopOpacity={0.38} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#242936" />
          <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
          <YAxis
            stroke="#64748B"
            fontSize={11}
            tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
          />
          <Tooltip contentStyle={DARK_TOOLTIP} />
          <Area
            type="monotone"
            dataKey="roomRev"
            name="Suites Revenue"
            stroke="#F59E0B"
            strokeWidth={2.5}
            fill="url(#amberGrad)"
          />
          <Area
            type="monotone"
            dataKey="diningRev"
            name="TapServe Dining"
            stroke="#10B981"
            strokeWidth={2.5}
            fill="url(#emeraldGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBarChart() {
  return (
    <div className="h-[270px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={MONTHLY_DATA} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#242936" />
          <XAxis dataKey="month" stroke="#64748B" fontSize={11} />
          <YAxis
            stroke="#64748B"
            fontSize={11}
            tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
          />
          <Tooltip contentStyle={DARK_TOOLTIP} />
          <Bar
            dataKey="revenue"
            name="Monthly Gross Revenue"
            fill="#F59E0B"
            radius={[8, 8, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusDonutCharts() {
  return (
    <div className="grid sm:grid-cols-2 gap-6">
      <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Room Status Mix (32 Suites)
        </div>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={ROOM_STATUS_DATA}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={4}
              >
                {ROOM_STATUS_DATA.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={DARK_TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {ROOM_STATUS_DATA.map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-slate-300">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.name}</span>
              <strong className="ml-auto text-white">{item.value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-[#161922] border border-[#242936] p-5 space-y-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Booking Channels (Direct vs OTA)
        </div>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={CHANNEL_MIX_DATA}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={4}
              >
                {CHANNEL_MIX_DATA.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={DARK_TOOLTIP} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1.5 text-[11px]">
          {CHANNEL_MIX_DATA.map((item) => (
            <div key={item.name} className="flex items-center gap-2 text-slate-300">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="truncate">{item.name}</span>
              <strong className="ml-auto text-white">{item.value}%</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

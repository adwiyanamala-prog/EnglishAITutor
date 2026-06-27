import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
  Legend
} from 'recharts';

// Theme interface to guarantee color sync
export interface ChartTheme {
  chartGrid: string;
  chartAccent: string;
  chartSecondary: string;
  chartTooltip: {
    bg: string;
    border: string;
    text: string;
  };
}

// -------------------------------------------------------------
// 1. Student Skills Radar / Polar Chart (CEFR Diagnostic)
// -------------------------------------------------------------
interface StudentSkillChartProps {
  theme: ChartTheme;
  data?: { subject: string; score: number; fullMark: number }[];
}

export function StudentSkillChart({ theme, data }: StudentSkillChartProps) {
  const defaultData = data || [
    { subject: 'Pronunciation (Accent)', score: 78, fullMark: 100 },
    { subject: 'Grammar Accuracy', score: 85, fullMark: 100 },
    { subject: 'Reading Comp', score: 90, fullMark: 100 },
    { subject: 'Writing Cohesion', score: 72, fullMark: 100 },
    { subject: 'Vocabulary Usage', score: 88, fullMark: 100 },
    { subject: 'Conversation Fluency', score: 65, fullMark: 100 },
  ];

  return (
    <div className="w-full h-64 md:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={defaultData}>
          <PolarGrid stroke={theme.chartGrid} strokeDasharray="3 3" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: 'currentColor', fontSize: 10, opacity: 0.8 }} 
          />
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            tick={{ fill: 'currentColor', fontSize: 9 }} 
          />
          <Radar
            name="Skills Mastery"
            dataKey="score"
            stroke={theme.chartAccent}
            fill={theme.chartAccent}
            fillOpacity={0.3}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.chartTooltip.bg,
              borderColor: theme.chartTooltip.border,
              color: theme.chartTooltip.text,
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// -------------------------------------------------------------
// 2. Student Weekly Study Duration Analytics (Bar Chart vs Goal)
// -------------------------------------------------------------
interface StudentStudyTimeChartProps {
  theme: ChartTheme;
  dailyGoal: number; // in minutes, e.g. 20
}

export function StudentStudyTimeChart({ theme, dailyGoal }: StudentStudyTimeChartProps) {
  const data = [
    { day: 'Mon', minutesSpent: 18, benchmark: dailyGoal },
    { day: 'Tue', minutesSpent: 25, benchmark: dailyGoal },
    { day: 'Wed', minutesSpent: 12, benchmark: dailyGoal },
    { day: 'Thu', minutesSpent: 30, benchmark: dailyGoal },
    { day: 'Fri', minutesSpent: 22, benchmark: dailyGoal },
    { day: 'Sat', minutesSpent: 40, benchmark: dailyGoal },
    { day: 'Sun', minutesSpent: 15, benchmark: dailyGoal },
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid stroke={theme.chartGrid} strokeDasharray="3 3" />
          <XAxis 
            dataKey="day" 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
          />
          <YAxis 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
            unit="m"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.chartTooltip.bg,
              borderColor: theme.chartTooltip.border,
              color: theme.chartTooltip.text,
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '10px', marginTop: '10px' }} />
          <Bar 
            name="Minutes Studied" 
            dataKey="minutesSpent" 
            fill={theme.chartAccent} 
            radius={[4, 4, 0, 0]} 
          />
          <Bar 
            name="Daily Goal Target" 
            dataKey="benchmark" 
            fill={theme.chartSecondary} 
            radius={[4, 4, 0, 0]}
            opacity={0.35}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// -------------------------------------------------------------
// 3. Teacher Class Overview Score Distribution (Area Chart)
// -------------------------------------------------------------
interface TeacherClassChartProps {
  theme: ChartTheme;
}

export function TeacherClassChart({ theme }: TeacherClassChartProps) {
  const data = [
    { week: 'Wk 1', classAvgPron: 72, classAvgGram: 70, activeUsers: 14 },
    { week: 'Wk 2', classAvgPron: 76, classAvgGram: 73, activeUsers: 18 },
    { week: 'Wk 3', classAvgPron: 81, classAvgGram: 79, activeUsers: 19 },
    { week: 'Wk 4', classAvgPron: 85, classAvgGram: 83, activeUsers: 20 },
  ];

  return (
    <div className="w-full h-60">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPron" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.chartAccent} stopOpacity={0.4}/>
              <stop offset="95%" stopColor={theme.chartAccent} stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorGram" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.chartSecondary} stopOpacity={0.4}/>
              <stop offset="95%" stopColor={theme.chartSecondary} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke={theme.chartGrid} strokeDasharray="3 3" />
          <XAxis 
            dataKey="week" 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
          />
          <YAxis 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
            domain={[50, 100]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.chartTooltip.bg,
              borderColor: theme.chartTooltip.border,
              color: theme.chartTooltip.text,
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '10px' }} />
          <Area 
            type="monotone" 
            name="Avg Pronunciation Accent" 
            dataKey="classAvgPron" 
            stroke={theme.chartAccent} 
            fillOpacity={1} 
            fill="url(#colorPron)" 
          />
          <Area 
            type="monotone" 
            name="Avg Grammar Accuracy" 
            dataKey="classAvgGram" 
            stroke={theme.chartSecondary} 
            fillOpacity={1} 
            fill="url(#colorGram)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// -------------------------------------------------------------
// 4. Parent Dashboard Longitudinal Progress Trajectory
// -------------------------------------------------------------
interface ParentProgressChartProps {
  theme: ChartTheme;
  studentScores: { label: string; score: number; date: string }[];
}

export function ParentProgressChart({ theme, studentScores }: ParentProgressChartProps) {
  // Format student scores list for Recharts
  const data = studentScores && studentScores.length ? [...studentScores].reverse().map(item => ({
    name: item.label,
    score: item.score,
    timestamp: item.date,
    cefrTarget: 80, // B2 CEFR proficiency milestone at 80% marks
  })) : [
    { name: 'Vocabulary Placement', score: 70, timestamp: '06-10', cefrTarget: 80 },
    { name: 'Intonation Spoken Coach', score: 75, timestamp: '06-14', cefrTarget: 80 },
    { name: 'Grammar Placement', score: 85, timestamp: '06-18', cefrTarget: 80 },
    { name: 'Fluency Assessment', score: 80, timestamp: '06-22', cefrTarget: 80 },
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="parentScoreGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.chartAccent} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={theme.chartAccent} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke={theme.chartGrid} strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            tick={{ fill: 'currentColor', fontSize: 9 }}
            axisLine={{ stroke: theme.chartGrid }}
          />
          <YAxis 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
            domain={[0, 100]}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.chartTooltip.bg,
              borderColor: theme.chartTooltip.border,
              color: theme.chartTooltip.text,
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '10px' }} />
          <Area 
            type="monotone" 
            name="Child Score Progress (%)" 
            dataKey="score" 
            stroke={theme.chartAccent} 
            strokeWidth={2.5}
            fillOpacity={1} 
            fill="url(#parentScoreGrad)" 
          />
          <Line 
            type="step" 
            name="CEFR Target Benchmark" 
            dataKey="cefrTarget" 
            stroke={theme.chartSecondary} 
            strokeDasharray="5 5" 
            strokeWidth={1.5}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// -------------------------------------------------------------
// 5. Admin Dashboard System SLA & Request Rates (Line Chart)
// -------------------------------------------------------------
interface AdminRequestsChartProps {
  theme: ChartTheme;
}

export function AdminRequestsChart({ theme }: AdminRequestsChartProps) {
  const data = [
    { hour: '00:00', requests: 420, slaUptime: 99.8, activeSessions: 89 },
    { hour: '04:00', requests: 180, slaUptime: 99.9, activeSessions: 42 },
    { hour: '08:00', requests: 880, slaUptime: 100.0, activeSessions: 220 },
    { hour: '12:00', requests: 1250, slaUptime: 99.9, activeSessions: 395 },
    { hour: '16:00', requests: 950, slaUptime: 99.7, activeSessions: 310 },
    { hour: '20:00', requests: 1450, slaUptime: 99.8, activeSessions: 450 },
  ];

  return (
    <div className="w-full h-56">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.chartAccent} stopOpacity={0.25}/>
              <stop offset="95%" stopColor={theme.chartAccent} stopOpacity={0}/>
            </linearGradient>
            <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={theme.chartSecondary} stopOpacity={0.2}/>
              <stop offset="95%" stopColor={theme.chartSecondary} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke={theme.chartGrid} strokeDasharray="3 3" />
          <XAxis 
            dataKey="hour" 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
          />
          <YAxis 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={{ stroke: theme.chartGrid }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: theme.chartTooltip.bg,
              borderColor: theme.chartTooltip.border,
              color: theme.chartTooltip.text,
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '10px' }} />
          <Area 
            type="monotone" 
            name="Generative AI Requests" 
            dataKey="requests" 
            stroke={theme.chartAccent} 
            fillOpacity={1} 
            fill="url(#colorRequests)" 
            strokeWidth={2}
          />
          <Area 
            type="monotone" 
            name="Concurrent Student Sessions" 
            dataKey="activeSessions" 
            stroke={theme.chartSecondary} 
            fillOpacity={1} 
            fill="url(#colorSessions)" 
            strokeWidth={1.5}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// -------------------------------------------------------------
// 6. Gamified Weekly Progress Area Chart (Mockup Alignment)
// -------------------------------------------------------------
interface GamifiedWeeklyProgressChartProps {
  theme: ChartTheme;
}

export function GamifiedWeeklyProgressChart({ theme }: GamifiedWeeklyProgressChartProps) {
  const data = [
    { name: 'Mon', value: 20 },
    { name: 'Tue', value: 45 },
    { name: 'Wed', value: 35 },
    { name: 'Thu', value: 65 },
    { name: 'Fri', value: 92 },
  ];

  return (
    <div className="w-full h-36">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 15, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="glowingArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.45}/>
              <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="name" 
            tick={{ fill: 'currentColor', fontSize: 10, fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tick={{ fill: 'currentColor', fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            domain={[0, 100]}
            hide={true}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#02181e',
              borderColor: '#2dd4bf',
              color: '#e2f1f4',
              borderRadius: '8px',
              fontSize: '11px',
            }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#f97316" 
            strokeWidth={3}
            fill="url(#glowingArea)" 
            dot={{ r: 5, fill: '#f97316', stroke: '#ffffff', strokeWidth: 2 }}
            activeDot={{ r: 8 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}


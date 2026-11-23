
import { useEffect } from "react";
import "./Charts.css";

import {
  BarChart,
  XAxis,
  YAxis,
  Tooltip,
  Bar,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import { useDispatch, useSelector } from "react-redux";

import {
  fetchAttendanceOverview,
} from "../../features/attendanceOverviewSlice/AttendanceOverviewSlice";


const RoundedBar = ({ x, y, width, height, fill }) => {
  const barWidth = 14;
  const gap = 10;

  if (
    x == null ||
    y == null ||
    width == null ||
    height == null ||
    height <= 0
  ) {
    return null;
  }

  return (
    <rect
      x={x + (width - barWidth) / 2}
      y={y + gap / 2}
      width={barWidth}
      height={Math.max(0, height - gap)}
      rx={6}
      ry={6}
      fill={fill}
    />
  );
};



const Charts = () => {
  const dispatch = useDispatch();

  const { data, loading, error } = useSelector(
    (state) => state.attendanceOverview
  );

  useEffect(() => {
    dispatch(fetchAttendanceOverview());
  }, [dispatch]);


  
const chartData = (Array.isArray(data) ? data : []).map(
  (item, index) => {

    const present = Number(item.present ?? item.present_count ?? 0);
    const late = Number(item.late ?? item.late_count ?? 0);
    const absent = Number(item.absent ?? item.absent_count ?? 0);

    // Dynamic total employees from API
    const totalEmployees = Number(
      item.total_employees ??
      item.total_employee ??
      item.employee_count ??
      (present + late + absent)
    );

    return {
      name: item.name || item.day || item.date || `Day ${index + 1}`,

      present: totalEmployees > 0
        ? (present / totalEmployees) * 100 : 0,

      late: totalEmployees > 0
        ? (late / totalEmployees) * 100 : 0,

      absent: totalEmployees > 0
        ? (absent / totalEmployees) * 100 : 0,

      presentCount: present,
      lateCount: late,
      absentCount: absent,
      totalEmployees,
    };
  }
);

const renderSkeleton = () => (
  <div className="chart-skeleton">

    <div className="skeleton-y-axis">
      {[100, 80, 60, 40, 20, 0].map((value) => (
        <span key={value}>{value}%</span>
      ))}
    </div>

    <div className="skeleton-chart">

      {[1, 2, 3, 4, 5, 6, 7].map((item) => (
        <div className="skeleton-column" key={item}>
          <div className="skeleton-bar purple" />
          <div className="skeleton-bar orange" />
          <div className="skeleton-bar red" />
          <div className="skeleton-label" />
        </div>
      ))}

    </div>
  </div>
);


  return (
    <div className="attendance-card">

      <div className="chart-head">
        <h1>Attendance Overview</h1>
      </div>


      {loading && renderSkeleton()}


      {!loading && error && (
        <p style={{ color: "red" }}>
          {typeof error === "string"
            ? error
            : JSON.stringify(error)}
        </p>
      )}


      {!loading && !error && chartData.length === 0 && (
        <p>No attendance data available.</p>
      )}


      {!loading && !error && chartData.length > 0 && (

        <div style={{ width: "100%", height: "550px" }}>

          <ResponsiveContainer width="100%" height="100%">


            <BarChart
              data={chartData}
              margin={{
                top: 20,
                right: 20,
                bottom: 10,
                left: 10,
              }}
              barCategoryGap="40%"
              barGap={0}
              className="chart-container"
            >
              <CartesianGrid
                vertical={false}
                stroke="#EAEAEA"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                ticks={[0, 20, 40, 60, 80, 100]}
                tickFormatter={(value) => `${value}%`}
                axisLine={false}
                tickLine={false}
                width={45}
              />

              <Tooltip
                formatter={(value, name) => [
                  `${value}%`,
                  name,
                ]}
              />

              <Bar
                dataKey="present"
                name="Present"
                stackId="attendance"
                fill="#6952E8"
                barSize={14}
                shape={<RoundedBar />}
                isAnimationActive={false}
              />

              <Bar
                dataKey="late"
                name="Late"
                stackId="attendance"
                fill="#FFB454"
                barSize={14}
                shape={<RoundedBar />}
                isAnimationActive={false}
              />

              <Bar
                dataKey="absent"
                name="Absent"
                stackId="attendance"
                fill="#F25564"
                barSize={14}
                shape={<RoundedBar />}
                isAnimationActive={false}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

    </div>
  );
};

export default Charts;

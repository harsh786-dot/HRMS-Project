import { useState, useEffect } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isBefore,
  isAfter,
} from "date-fns";
import "./Calendar.css";
import { useDispatch, useSelector } from "react-redux";
import { fetchCalendarList, createCalendarTask } from "../../features/calendarListSlice/CalendarListSlice";
import Loader from "../loader/Loader";
import Button from "../button/Button";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [designation, setDesignation] = useState("");
  const [taskDate, setTaskDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [startTime, setStartTime] = useState("");
  const [addTask, setAddTask] = useState([
    {
      id: Date.now(),
      time: "",
      description: "",
      title: "",
    },
  ]);
  const monthEnd = endOfMonth(currentMonth);
  const dispatch = useDispatch();
  const { data, loading, error,addLoading } = useSelector(
    (state) => state.calendarList
  );
  const monthStart = startOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, {
    weekStartsOn: 0,
  });

  const calendarEnd = endOfWeek(monthEnd, {
    weekStartsOn: 0,
  });

  const dates = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    dates.push(day);
    day = addDays(day, 1);
  }

  const taskAdd = () => {
    setAddTask([
      ...addTask,
      {
        id: Date.now(),
        time: "",
        description: "",
        title: "",
      },
    ]);
  };

  const removeTask = (id) => {
    setAddTask(
      addTask.filter((task) => task.id !== id)
    );
  };

  const updateTask = (id, field, value) => {
    setAddTask(
      addTask.map((task) =>
        task.id == id
          ? { ...task, [field]: value }
          : task
      )
    );
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);

    if (!startDate || endDate) {
      setStartDate(date);
      setEndDate(null);
      return;
    }

    if (isSameDay(date, startDate)) {
      setStartDate(null);
      setEndDate(null);
      return;
    }

    if (isBefore(date, startDate)) {
      setEndDate(startDate);
      setStartDate(date);
    } else {
      setEndDate(date);
    }
  };

  const isInRange = (date) =>
    startDate &&
    endDate &&
    isAfter(date, startDate) &&
    isBefore(date, endDate);

  const goToPreviousMonth = () => {
    setCurrentMonth((month) => subMonths(month, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth((month) => addMonths(month, 1));
  };

  useEffect(() => {
    dispatch(fetchCalendarList());
  }, [dispatch]);

    const groupedTasks = (() => {
        if (!Array.isArray(data)) return {};

        const filteredTasks = data.filter((item) => {
            if (!item.date) return false;

            const taskDate = new Date(item.date);

            if (startDate && endDate) {
                return (
                    !isBefore(taskDate, startDate) &&
                    !isAfter(taskDate, endDate)
                );
            }

            return isSameDay(taskDate, selectedDate);
        });

        return filteredTasks
            .sort((a, b) => {
                return a.start_time.localeCompare(b.start_time);
            })
            .reduce((groups, item) => {
                const dateKey = format(
                    new Date(item.date),
                    "yyyy-MM-dd"
                );

                if (!groups[dateKey]) {
                    groups[dateKey] = [];
                }

                groups[dateKey].push(item);

                return groups;
            }, {});
    })();

  const handleAddTask = () => {
    setTaskDate(format(selectedDate, "yyyy-MM-dd"));
    setShowAddTask(true);
  };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const newTask = {
            title: taskTitle,
            designation: designation,
            date: taskDate,
            start_time: startTime,
        };

        try {
            await dispatch(createCalendarTask(newTask)).unwrap();

            // Refresh GET API after successful POST
            await dispatch(fetchCalendarList()).unwrap();

            setTaskTitle("");
            setDesignation("");
            setStartTime("");
            setShowAddTask(false);

        } catch (error) {
            console.log("Task creation failed:", error);
        }
    };

  if (loading) return <Loader />;

  if (error) return <p>Error: {error}</p>;

  return (
    <div className="calendar">

      {/* Calendar Header */}

      <div className="calendar-my">
        <span>My Schedule</span>

        <div className="calendar-icon">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 10h18" />
            <path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" />
          </svg>
        </div>
      </div>

      {/* Month Navigation */}

      <div className="calendar-navigation">

        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goToPreviousMonth}
          aria-label="Previous month"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18l-6-6 6-6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <span className="calendar-month">
          {format(currentMonth, "MMMM, yyyy")}
        </span>

        <button
          type="button"
          className="calendar-nav-btn"
          onClick={goToNextMonth}
          aria-label="Next month"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 18l6-6-6-6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

      </div>

      {/* Weekdays */}

      <div className="calendar-weekdays">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="calendar-weekday">
            {weekday}
          </div>
        ))}
      </div>

      {/* Calendar Dates + Range */}

      <div className="calendar-dates">

        {dates.map((date) => {

          const isStart = startDate && isSameDay(date, startDate);
          const isEnd = endDate && isSameDay(date, endDate);
          const isSelected = isStart || isEnd;
          const isMiddle = isInRange(date);
          const isOutside = !isSameMonth(date, currentMonth);

          return (
            <button
              type="button"
              key={date.toISOString()}
              className={[
                "calendar-date",
                isOutside ? "outside-month" : "",
                isSelected ? "selected-date" : "",
                isMiddle ? "middle-date" : "",
                isStart ? "range-start" : "",
                isEnd ? "range-end" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => handleDateClick(date)}
              aria-label={format(date, "EEEE, d MMMM yyyy")}
              aria-pressed={Boolean(isSelected)}
            >
              <span>{format(date, "d")}</span>
            </button>
          );
        })}

      </div>

          <div className="calendar-task-section">
              {Object.keys(groupedTasks).length > 0 ? (
                  Object.entries(groupedTasks)
                      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
                      .map(([date, tasks]) => (

                      <div className="task-date-group" key={date}>
                          <div className="task-date-heading">
                              <h3>
                                  {format(
                                      new Date(date + "T00:00:00"),
                                      "EEEE, dd MMMM yyyy"
                                  )}
                              </h3>
                              <button
                                  type="button"
                                  className="task-menu"
                                  onClick={() => {
                                      setTaskDate(date);
                                      setShowAddTask(true);
                                  }}
                                  aria-label="Add task"
                              >
                                  <svg
                                      width="20"
                                      height="20"
                                      viewBox="0 0 24 24"
                                      fill="currentColor"
                                  >
                                      <circle cx="12" cy="5" r="1.5" />
                                      <circle cx="12" cy="12" r="1.5" />
                                      <circle cx="12" cy="19" r="1.5" />
                                  </svg>
                              </button>
                          </div>

                          {tasks.map((item, index) => (
                              <div
                                  className="interview-day"
                                  key={item.id || index}
                              >
                                  <div className="interview-item">
                                      <h3>{item.start_time}</h3>
                                      <div className="interview-details">
                                          <p>{item.designation}</p>
                                          <h4>{item.title}</h4>
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  ))
              ) : (
                  <div className="empty-task">
                      <p>No tasks scheduled for this date.</p>
                      <Button
                              icon=""
                              text="+ Add Task"
                              width="130px"
                              height="45px"
                              backgroundColor="#7152F3"
                              border="1px solid #7152F3"
                              color="#ffff"
                              borderRadius="10px"
                              type="button"
                              onClick={handleAddTask}></Button>
                  </div>
              )}
          </div>
      {/* Add Task Modal */}
          {showAddTask && (
              <div className="task-modal-overlay">
                  <div className="task-modal">
                      <h3>Add New Task</h3>
                      <form onSubmit={handleSubmit}>
                          <label>Task Date</label>
                          <input
                              type="date"
                              value={taskDate}
                              readOnly
                          />

                          <label>Task Title</label>
                          <input
                              type="text"
                              placeholder="Enter task title"
                              value={taskTitle}
                              onChange={(e) => setTaskTitle(e.target.value)}
                              required
                          />

                          <label>Designation</label>
                          <input
                              type="text"
                              placeholder="Enter designation"
                              value={designation}
                              onChange={(e) => setDesignation(e.target.value)}
                              required
                          />

                          <label>Start Time</label>
                          <input
                              type="time"
                              value={startTime}
                              onChange={(e) => setStartTime(e.target.value)}
                              required
                          />

                          <div className="task-modal-buttons">
                              
                              <Button
                              icon=""
                              text="Cancel"
                              width="100px"
                              height="50px"
                              backgroundColor="#7152F3"
                              border="1px solid #7152F3"
                              color="#ffff"
                              borderRadius="10px"
                              type="button"
                              onClick={() => setShowAddTask(false)}></Button>

                          <Button
                              icon=""
                              text="Add"
                              width="100px"
                              height="50px"
                              border="1px solid #A2A1A833"
                              color="black"
                              borderRadius="10px"
                              type="submit" disabled={addLoading}> {addLoading ? "Adding..." : "Add Task"}</Button>
                          </div>
                      </form>
                  </div>
              </div>
          )}
    </div>
  );
}

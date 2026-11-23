import { useState } from 'react'
import "./Addholiday.css"
import Button from "../../component/button/Button"
import { useDispatch } from "react-redux";
import { addHoliday,fetchHoliday } from "../../features/holidaySlice/HolidaySlice";
import { STRINGS } from '../../constants/strings';

const Addholiday = ({ onClose }) => {
  const [holidayName, setHolidayName] = useState("");
  const [date, setDate] = useState("");
  const dispatch = useDispatch();
  const handleSubmit = async () => {
  const holidayData = {
    holiday_name: holidayName,
    date: date
  };

  try {
    await dispatch(addHoliday(holidayData)).unwrap();
    dispatch(fetchHoliday());
    onClose();
  } catch (error) {
    console.log("Holiday Add Error:", error);
  }
};

  return (
    <div className='add-holiday'>
      <div className='addholiday-container'>
        <h1>{STRINGS.ADD_HOLIDAY}</h1>

        <div className='add-holiday-input'>
          <input
            type="text"
            placeholder="Holiday Name"
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
          />
        </div>

        <div className='add-holiday-input'>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="holiday-btn">
          <Button
            icon=""
            text="Cancle"
            width="50%"
            height="50px"
            backgroundColor="white"
            border="1px solid #A2A1A833"
            color="#16151C"
            borderRadius="10px"
            onClick={onClose}
          />

          <Button
            icon=""
            text="Add"
            width="50%"
            height="50px"
            backgroundColor="#7152F3"
            border="1px solid #7152F3"
            color="#ffff"
            borderRadius="10px"
            onClick={handleSubmit}
          />
        </div>
      </div>
    </div>
  )
}

export default Addholiday

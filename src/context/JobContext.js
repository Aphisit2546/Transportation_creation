import React, { createContext, useContext, useState } from "react";

const JobContext = createContext();

const generateJobCode = () => {
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const randomLetters = Array(2)
    .fill(null)
    .map(() => letters[Math.floor(Math.random() * letters.length)])
    .join("");
  const randomNumbers = Math.floor(1000000 + Math.random() * 9000000);
  return `${randomLetters}${randomNumbers}`;
};

export const JobProvider = ({ children }) => {
  const [jobCode, setJobCode] = useState(generateJobCode()); // ✅ สร้างครั้งแรก

  // ใช้ตอน "เริ่มงานใหม่" เท่านั้น
  const createNewJob = () => setJobCode(generateJobCode());

  // ล้างค่า ถ้าต้องการเริ่มระบบใหม่หมด
  const resetJobCode = () => setJobCode("");

  return (
    <JobContext.Provider
      value={{ jobCode, setJobCode, createNewJob, resetJobCode }}
    >
      {children}
    </JobContext.Provider>
  );
};

export const useJob = () => useContext(JobContext);

import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { genId } from "../utils/genId";

const JobsContext = createContext();

export const JobsProvider = ({ children }) => {
  const [jobs, setJobs] = useState([]);

  // ✅ โหลดข้อมูลงานจาก AsyncStorage เมื่อเปิดแอป
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("jobs");
        if (stored) setJobs(JSON.parse(stored));
      } catch (err) {
        console.log("❌ Load jobs error:", err);
      }
    })();
  }, []);

  // ✅ บันทึกข้อมูลงานทุกครั้งที่เปลี่ยน
  useEffect(() => {
    AsyncStorage.setItem("jobs", JSON.stringify(jobs)).catch((err) =>
      console.log("❌ Save jobs error:", err)
    );
  }, [jobs]);

  // ✅ เพิ่มงานใหม่ (รองรับทั้ง draft / completed)
  const addJob = (job, completed = false) => {
    const newJob = {
      ...job,
      id: job.id || genId(), // ใช้ genId เพื่อกันซ้ำ
      completed,
      createdAt: job.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setJobs((prev) => {
      // กันซ้ำ ถ้ามีรหัสงานนี้แล้ว → อัปเดตแทน
      const existing = prev.find((j) => j.id === newJob.id);
      if (existing) {
        return prev.map((j) => (j.id === newJob.id ? newJob : j));
      }
      return [...prev, newJob];
    });

    return newJob.id;
  };

  // ✅ อัปเดตงาน (ใช้ตอนแก้ไขข้อมูลใน Deliverystatus / Expense)
  const updateJob = (id, updated) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? { ...j, ...updated, updatedAt: new Date().toISOString() }
          : j
      )
    );
  };

  // ✅ ทำเครื่องหมายว่างานเสร็จแล้ว (ไม่ลบ)
  const markJobAsCompleted = (id) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id
          ? { ...j, completed: true, updatedAt: new Date().toISOString() }
          : j
      )
    );
  };

  // ✅ ลบงานแบบปลอดภัย (soft delete)
  const removeJob = async (id) => {
    setJobs((prev) => {
      const updated = prev.filter((j) => j.id !== id);
      AsyncStorage.setItem("jobs", JSON.stringify(updated)).catch((err) =>
        console.log("❌ Save after remove error:", err)
      );
      return updated;
    });
  };

  // ✅ รีเซ็ตทุกงาน (ใช้เฉพาะตอน debug หรือ clear cache)
  const clearAllJobs = async () => {
    setJobs([]);
    await AsyncStorage.removeItem("jobs");
  };

  // ✅ ดึงเฉพาะงานที่ยังไม่เสร็จ (ใช้ใน Home)
  const getActiveJobs = () => jobs.filter((j) => !j.completed);

  // ✅ ดึงเฉพาะงานที่เสร็จแล้ว (ใช้ในรายงานหรือ Expense)
  const getCompletedJobs = () => jobs.filter((j) => j.completed);

  const getJobById = (id) => jobs.find((j) => j.id === id);

  return (
    <JobsContext.Provider
      value={{
        jobs,
        addJob,
        updateJob,
        removeJob,
        markJobAsCompleted,
        clearAllJobs,
        getActiveJobs,
        getCompletedJobs,
        getJobById,
      }}
    >
      {children}
    </JobsContext.Provider>
  );
};

export const useJobs = () => useContext(JobsContext);

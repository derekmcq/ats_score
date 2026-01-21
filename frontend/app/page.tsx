'use client'

import { useState } from 'react';
import Image from "next/image";
import Form from 'next/form';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner"
import axios from 'axios';

export default function Home() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const errors = [];
  let loading = false;

  const analyzeResume = async () => {
    if (!file || !jobDescription) {
      errors.push("Please enter all details");
    }

    if (jobDescription.trim() === '') {
      errors.push("Please enter a job description");
    }

    loading = true;
    const formData = new FormData();
    formData.append('resume', file);
    formData.append('job_description', jobDescription);
    try {
      const response = await axios.post(
          'http://127.0.0.1:8000/analyze',
          formData,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
            withCredentials: true,
          }
      );

      const atsScore = response.data['ATS Score']
      const matchedKeywords = response.data['Matched Keywords'];
      toast("Here's your ATS Score", {
        description: `Score: ${atsScore}\nMatched Keywords: ${matchedKeywords.join(', ')}`
      })
    } catch (error) {
      console.error('Error uploading: ', error);
      alert('There were errors.');
    } finally {
      loading = false;
    }
  }

  const handleJobDescriptionChange = (jobDescription: string) => setJobDescription(jobDescription);
  const handleResumeChange = (event) => {
    if (event.target.files) {
      setFile(event.target.files[0]);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center font-sans">
      <Toaster duration={10000} position={"top-center"} />
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-red sm:items-start">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance">
            Add a resume and job description and click the button 🙂
          </h1>
          <Field>
            <FieldLabel htmlFor="picture">Resume</FieldLabel>
            <Input
                id="picture"
                type="file"
                onChange={(event) => handleResumeChange(event)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="jobDescription">Job Description</FieldLabel>
            <Textarea
                id="jobDescription"
                rows={35}
                cols={70}
                name="jobDescription"
                value={jobDescription}
                placeholder="Job description goes here."
                onChange={(event) => handleJobDescriptionChange(event.target.value)}
            />
          </Field>
          <Button onClick={() => analyzeResume()} disabled={loading}>
            {loading && <Spinner data-icon="inline-start" />}
            THE BUTTON
          </Button>
        </div>
      </main>
    </div>
  );
}

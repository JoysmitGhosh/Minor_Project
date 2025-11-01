import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api'; // ✅ Import your helper

const useDropdownSender = () => {
  const [selectedOption, setSelectedOption] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setSelectedOption(e.target.value);
  };

  const handleSubmit = async () => {
    if (!selectedOption) {
      setMessage("Please select an option.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    const payload = {
      selected_role: selectedOption
    };

    try {
      const response = await apiRequest('http://127.0.0.1:8000/get_role/', { // ✅ Using helper
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Response from Django:', data);

      if (response.ok) {
        navigate('/qna', {
          state: {
            questions: data.questions,
            role: selectedOption,
          }
        });
      } else {
        setMessage("Submission failed. Try again.");
      }
    } catch (error) {
      console.error('Error sending data to API:', error);
      setMessage("Submission failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return {
    selectedOption,
    handleChange,
    handleSubmit,
    submitting,
    message,
  };
};

export default useDropdownSender;

export const handleControllerResponse = (fn) => {
    return async (req, res) => {
      try {
        await fn(req, res);
      } catch (error) {
        console.error('Controller Error:', error);
        const statusCode = error.message === 'Job not found' || error.message === 'Student not found'
          ? 404 : 500;
  
        res.status(statusCode).json({ message: error.message || 'Server error' });
      }
    };
  };
  
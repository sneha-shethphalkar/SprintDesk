import { useCallback, useState } from 'react';

/** Minimal form state helper. Pass a stable (module-level) initial object. */
export function useForm(initialValues) {
  const [values, setValues] = useState(initialValues);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }, []);

  const reset = useCallback(() => setValues(initialValues), [initialValues]);

  return { values, setValues, handleChange, reset };
}

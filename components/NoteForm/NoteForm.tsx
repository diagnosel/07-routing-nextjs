'use client';

import { ErrorMessage, Field, Form, Formik } from 'formik';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Yup from 'yup';
import { NOTE_TAGS, type NewNote } from '@/types/note';
import { createNote } from '@/lib/api/browser';
import css from './NoteForm.module.css';

interface NoteFormProps {
  onCancel: () => void;
  onSuccess: () => void;
}

const initialValues: NewNote = { title: '', content: '', tag: 'Todo' };
const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .max(50, 'Use no more than 50 characters.')
    .required('Title is required.'),
  content: Yup.string().max(500, 'Use no more than 500 characters.'),
  tag: Yup.string()
    .oneOf(NOTE_TAGS, 'Choose a valid tag.')
    .required('Tag is required.'),
});

export default function NoteForm({ onCancel, onSuccess }: NoteFormProps) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
      onSuccess();
    },
  });

  const handleSubmit = async (values: NewNote) => {
    try {
      await mutation.mutateAsync({ ...values, title: values.title.trim() });
    } catch {
      // The mutation error is shown below. Keep the form values for another try.
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, errors, touched }) => (
        <Form className={css.form}>
          <div className={css.formGroup}>
            <label htmlFor="title">Title</label>
            <Field
              id="title"
              type="text"
              name="title"
              className={css.input}
              aria-describedby="title-error"
              aria-invalid={Boolean(touched.title && errors.title)}
            />
            <ErrorMessage
              id="title-error"
              name="title"
              component="span"
              className={css.error}
            />
          </div>
          <div className={css.formGroup}>
            <label htmlFor="content">Content</label>
            <Field
              as="textarea"
              id="content"
              name="content"
              rows={8}
              className={css.textarea}
              aria-describedby="content-error"
              aria-invalid={Boolean(touched.content && errors.content)}
            />
            <ErrorMessage
              id="content-error"
              name="content"
              component="span"
              className={css.error}
            />
          </div>
          <div className={css.formGroup}>
            <label htmlFor="tag">Tag</label>
            <Field
              as="select"
              id="tag"
              name="tag"
              className={css.select}
              aria-describedby="tag-error"
              aria-invalid={Boolean(touched.tag && errors.tag)}
            >
              {NOTE_TAGS.map((tag) => (
                <option value={tag} key={tag}>
                  {tag}
                </option>
              ))}
            </Field>
            <ErrorMessage
              id="tag-error"
              name="tag"
              component="span"
              className={css.error}
            />
          </div>
          {mutation.isError && (
            <p className={css.error} role="alert">
              Could not create the note. Your text is still here. Try again.
            </p>
          )}
          <div className={css.actions}>
            <button
              type="button"
              className={css.cancelButton}
              onClick={onCancel}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={css.submitButton}
              disabled={isSubmitting || mutation.isPending}
            >
              Create note
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

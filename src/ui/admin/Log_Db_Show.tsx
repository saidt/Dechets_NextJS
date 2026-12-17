"use client";

import {
  Empty_Log,
  log_Columns,
  LOG_FETCH_URL,
  LOG_SHOW_TITLE,
  LOG_TABLE_NAME,
  log_Schema,
  Log_Type 
} from "@/types/log-db";
import { GenericShowPage } from "@/components/form-show/GenericShowPage";
import { Mode } from "@/lib/types";
import { useState } from "react";
import { MuiDatePicker, MuiPKNumberField, MuiTextField } from "@/components/form-show/Inputs";
import { useParams, useSearchParams } from "next/navigation";
import dayjs from "dayjs";

const Log_Db_Show = () => {
  const { id } = useParams<{ id: string }>();
  
  const searchParams = useSearchParams();
  const edit = Boolean(searchParams.get('edit'));

  const [log, set_Log] = useState<Log_Type>(Empty_Log);
  const [mode, setMode] = useState<Mode>("Browse"); 
  const [errors, setErrors] = useState<Partial<Record<keyof Log_Type, string>>>({});

  function validate(log: Log_Type) : boolean {    
    const result = log_Schema.safeParse(log);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      const validationErrors = result.error;
      for (const issue of validationErrors.issues) {
        fieldErrors[issue.path.toString()] = issue.message;
      };
      setErrors(fieldErrors);
      return false
    }
    setErrors({}); 
    return true
  }

  const get_Duplicate_Log = () => {
    const { id, ...rest } : Log_Type = log;
    const dupEntity : Log_Type = { id: Empty_Log.id, ...rest }
    return dupEntity
  }
	
	const getModifiedWithId = (log : Log_Type, modifiedLog : Partial<Log_Type>) : Partial<Log_Type> => {
    const modifiedWithId={ id: log.id, ...modifiedLog};
    return modifiedWithId
  }

  function set_Log_Value(name: string, value: any) {
    set_Log((prevLog) => ({
      ...prevLog,
      [name]: value,
    }));
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    set_Log_Value(name, value);
  };
  
  const get_New_Log = () => {
    const newEntity : Log_Type = { ...Empty_Log }
    return newEntity
  }
  return (
    <GenericShowPage<Log_Type>
      apiUrl={ LOG_FETCH_URL}
      entityId={id}
      tableName={ LOG_TABLE_NAME }
      columns={ log_Columns }
      isEditMode={edit}
      setRemoteMode={setMode}
      setEditedEntity={ set_Log }
      getDisplayName={(log: Log_Type) => LOG_SHOW_TITLE+" "+log.id}
      getId={(log: Log_Type) =>  log.id }
      getEditedEntity={() => log }
      getNewEntity={get_New_Log }
      getDuplicateEntity={get_Duplicate_Log }
      getModifiedWithId={getModifiedWithId}
      validate={validate}
      children={
        <>
          <MuiPKNumberField
            name="id"
            label="Id"
            value={ log.id }
            fullWidth
            mode={mode}
            error={!!errors.id }
            helperText={errors.id }
            onChange={handleChange}
            onClear={() => set_Log_Value("id", "")} 
          />
          <MuiDatePicker
            name="date_oper"
            label='Date Opération'
            value={dayjs(log.date_oper)}
            onChange={(date) => set_Log_Value('date_oper', date)}
            mode={mode}
            onClear={() => set_Log_Value("date_oper", null)}
            error={!!errors.date_oper }
            helperText={errors.date_oper }
            format="DD/MM/YYYY"
          />
          <MuiTextField
            name="user_id"
            label="Utilisateur"
            value={ log.user_id }
            fullWidth
            mode={mode}
            error={!!errors.user_id }
            helperText={errors.user_id }
            onChange={handleChange}
            onClear={() => set_Log_Value("user_id", "")}
          />
          <MuiTextField
            name="severite"
            label="Sévérité"
            value={ log.severite }
            fullWidth
            mode={mode}
            error={!!errors.severite }
            helperText={errors.severite }
            onChange={handleChange}
            onClear={() => set_Log_Value("severite", "")}
          />
          <MuiTextField
            name="message"
            label="Message"
            value={ log.message }
            fullWidth
            mode={mode}
            error={!!errors.message }
            helperText={errors.message }
            onChange={handleChange}
            onClear={() => set_Log_Value("message", "")}
          />
          <MuiTextField
            name="contexte"
            label="Contexte"
            value={ log.contexte }
            fullWidth
            mode={mode}
            error={!!errors.contexte }
            helperText={errors.contexte }
            onChange={handleChange}
            onClear={() => set_Log_Value("contexte", "")}
          />
        </>
      }
    />
  );
};

export default Log_Db_Show;
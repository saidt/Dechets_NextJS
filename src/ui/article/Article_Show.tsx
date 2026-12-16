"use client";

import { Empty_Article, ARTICLE_FETCH_URL, ARTICLE_TABLE_NAME, article_Schema, Article_Type, article_Columns } from "@/types/article";
import { GenericShowPage } from "@/components/form-show/GenericShowPage";
import { useEffect, useState } from "react";
import { MuiPKTextField, MuiTextField, MuiSelect } from "@/components/form-show/Inputs";
import { useSearchParams } from "next/navigation";
import { Stored_Proc_Param_Type } from "@/types/sp";
import { formatDateTime } from "@/lib/date-utils";
import useAuth from "@/app/context/UseAuth";
import { StatistiqueMenu } from "@/components/ui/menu/Menus";
import PeriodeDialog from "@/components/ui/dialog/PeriodeDialog";
import Stored_Proc_List from "../sp/Stored_Proc_List";
import { fetchPeriode, PeriodeResultType } from "@/lib/periode";
import { handleError } from "@/lib/error";
import { useAppContext } from "@/app/context/AppContext";
import { useUrlParams } from "@/lib/useUrlParams";
import { CmListProps, Filter, Mode } from "@/lib/types";
import { ReferenceField } from "@/components/form-show/ReferenceField";
import { Unite_Type, UNITE_URL } from "@/types/unite";
import Unite_List from "@/ui/unite/Unite_List";
import { fetch_Unite } from "@/fetch/unite";
import { MenuItem } from "@mui/material";
import { fetch_All_Parametre_Ligne_List } from "@/fetch/parametre-ligne";
import { getResponseData } from "@/lib/html";
import { MAX_ALL_DATA_SIZE } from "@/lib/consts";
import { Parametre_Ligne_Type } from "@/types/parametre-ligne";
import { useParametreLigneItems } from "@/components/form-show/ParametreLigneItems";

const Unite_List_Modal = (props: CmListProps<Unite_Type>) => (
  <Unite_List {...props} isModalList={true} />
);

const Article_Show = () => {
  const [article, setArticle] = useState<Article_Type>(Empty_Article);
  const [mode, setMode] = useState<Mode>("Browse"); 
  const [errors, setErrors] = useState<Partial<Record<keyof Article_Type, string>>>({});

  const [unite_stk_forceOpen, set_unite_stk_forceOpen] = useState<boolean>(false);

  const [dateDeb, setDateDeb] = useState<Date | null>(new Date());
  const [dateFin, setDateFin] = useState<Date | null>(new Date());
  const [spName, setSpName] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [params, setParams] = useState<Stored_Proc_Param_Type[]>([]);
  
  const [periodeOpen, setPeriodeOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const { addNotification } = useAppContext();
  const natureItems = useParametreLigneItems('ART_NATURE', article.nature);

  const { id } = useUrlParams<{ id: string }>();
  //consoleInfo('ArticleShowPage idParam: ', id)

  const searchParams = useSearchParams();
  const edit = Boolean(searchParams.get('edit'));
  //consoleInfo('ArticleShowPage edit: ', edit)

  function validate(article: Article_Type) : boolean {    
    const result = article_Schema.safeParse(article);
    //consoleInfo('validate result: ', result);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      const validationErrors = result.error;
      for (const issue of validationErrors.issues) {
        fieldErrors[issue.path.toString()] = issue.message;
      };
      setErrors(fieldErrors);
      //consoleInfo('validate errors : ', JSON.stringify(fieldErrors));
      return false
    }
    setErrors({}); 
    return true
  }

  const getNewArticle = () => {
    const newEntity : Article_Type = Empty_Article
    return newEntity
  }

  const getDuplicateArticle = () => {
    const { code, ...rest } : Article_Type = article;
    const dupEntity : Article_Type = { code:'', ...rest}
    //consoleInfo('getDuplicateArticle dupEntity: ', dupEntity)
    return dupEntity
  }
	
	const getModifiedWithId = (article : Article_Type, modifiedArticle : Partial<Article_Type>) : Partial<Article_Type> => {
    const modifiedWithId={ code: article.code, ...modifiedArticle};
    return modifiedWithId
  }

  function set_Article_Value(name: string, value: any) {
    //consoleInfo('set_Article_Value name/value ', name, '/', value)
    setArticle((prevArticle) => ({
      ...prevArticle,
      [name]: value,
    }));
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    set_Article_Value(name, value);
  };

  const check_unite_stk = async(value: string) : Promise<boolean> => {
    setLoading(true)
    try {
      const response = await fetch_Unite(value)
      const data : Unite_Type = await getResponseData(response, 'check_unite_stk api error')
      //consoleInfo('Article_Show check_unite_stk data ', data)

      if (! data) {
        return false
      }
      else {
        return true
      }
    }
    catch (err) {
      handleError('check_unite_stk api error', err, addNotification)
      return false
    }
    finally {
      setLoading(false)
    }
  };
	
  async function set_Unite_Stk(value: string) {
    //consoleInfo('Article_Show set_unite_stk value ', value)
    set_Article_Value('unite_stk', value);
    const ret = await check_unite_stk(value)
    //consoleInfo('Article_Show set_unite_stk ret ', ret)
    set_unite_stk_forceOpen(false)
    if (ret === false) {
      set_unite_stk_forceOpen(true)
    }
  }

  const handle_Unite_Stk_Blur = async(
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { value } = e.target;
    //consoleInfo('Article_Show handleBlur unite_stk ', value)
    const ret = await check_unite_stk(value)
    //consoleInfo('Article_Show handle_Unite_Stk_Blur ret ', ret)
    set_unite_stk_forceOpen(false)
    if (ret === false) {
      set_unite_stk_forceOpen(true)
    }
  };

  const unite_initialFilter: Filter<Unite_Type> = {
    code: String(article.unite_stk ?? '')
  };

  const [natures, setNatures] = useState<Parametre_Ligne_Type[]>([]);

  useEffect(() => {
    async function load_Natures() {
      try {
        const response = await fetch_All_Parametre_Ligne_List(
          { page: 0, pageSize: MAX_ALL_DATA_SIZE, sort: { field: 'code', direction: 'asc' }, filter: {}, quickSearch: '' },
          'ART_NATURE'
        );
        const json = await getResponseData<{ data: Parametre_Ligne_Type[] }>(response, 'Natures article');
        setNatures(json.data);
      }
      catch (err) {
        handleError('Natures article', err, addNotification);
      }
    }
    load_Natures();
  }, []);

  const handle_Stat_Un_Detail = () => {
    setSpName("dbo.STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL")
    setPeriodeOpen(true)
  };

  const handle_Execute_Periode = () => {
    if (spName === "dbo.STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL") {
      setTitle(
        `Statistiques des sorties déchets de l'article ${article.code}
        du ${dateDeb ? formatDateTime(dateDeb) : ''}
        au ${dateFin ? formatDateTime(dateFin) : ''}`
      );
      setParams([
        {name: "ArticleCode", value: article.code},
        {name: "DateDeb", value: dateDeb},
        {name: "DateFin", value: dateFin}
      ])
    }
    setStatsOpen(true)
  };

  const handleClosePeriode = () => {
    setPeriodeOpen(false);
  };

  const handleCloseStats = () => {
    setStatsOpen(false);
  };

  const { hasRole } = useAuth();

  const optionsMenu : React.ReactNode[] = [
    (hasRole("dbo.STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL.EXEC") && 
      <StatistiqueMenu caption="Statistiques des sorties déchets d'un article (détail)" onClick={handle_Stat_Un_Detail} />)
  ]

  useEffect(() => {
    async function fetch_Periode() {
      setLoading(true);
      try {
        const result : PeriodeResultType = await fetchPeriode();
        // On error the dates are the current month (the error is shown below)
        setDateDeb(result.dateDeb);
        setDateFin(result.dateFin);
        if (result.error) {
          addNotification(result.error, "error");
        }
      }
      catch (err) {
        handleError("Article_Show fetch_Periode failed", err, addNotification);
      }
      finally {
        setLoading(false);
      }
    }
    fetch_Periode();
  }, []);

  return (
    <>
      <GenericShowPage<Article_Type>
        tableName={ ARTICLE_TABLE_NAME }
        columns={article_Columns}
        apiUrl={ ARTICLE_FETCH_URL}
        entityId={id}
        isEditMode={edit}
        optionsMenu={optionsMenu}
        loading={loading}
        setRemoteMode={setMode}
        setEditedEntity={ setArticle }
        getDisplayName={(article: Article_Type) => 'Article '+article. code}
        getId={(article: Article_Type) =>  article.code }
        getEditedEntity={() => article }
        getNewEntity={getNewArticle }
        getDuplicateEntity={getDuplicateArticle }
        getModifiedWithId={getModifiedWithId}
        validate={validate}
        children={
          <>
            <MuiPKTextField
              name="code"
              label="Code"
              value={ article.code }
              fullWidth
              mode={mode}
              error={!!errors.code }
              helperText={errors.code }
              onChange={handleChange}
              onClear={() => set_Article_Value("code", "")} 
            />
            <MuiTextField
              name="designation"
              label="Désignation"
              value={ article.designation }
              fullWidth
              mode={mode}
              error={!!errors.designation }
              helperText={errors.designation }
              onChange={handleChange}
              onClear={() => set_Article_Value("designation", "")}
            />
            <ReferenceField 
              name="unite_stk"
              label="Unite stock"
              value={ article.unite_stk }
              fullWidth
              onChange={handleChange}
              onBlur={handle_Unite_Stk_Blur}
              error={!!errors.unite_stk }
              helperText={errors.unite_stk }
              mode={mode}
              onClear={() => set_Article_Value('unite_stk', '')}  
              fieldName='code'
              setValue={function (value: any): void {
                set_Unite_Stk(value);
              }}
              maxRows="md"
              DataTableComponent={ Unite_List_Modal }
              dataTableProps={ { initialFilter: unite_initialFilter } }
              followUrl={`${ UNITE_URL }/${ article.unite_stk }`}
              forceOpen={ unite_stk_forceOpen }
            />
            <MuiSelect
              name="nature"
              label="Nature"
              value={article.nature?.trimEnd() ?? ''}
              mode={mode}
              error={!!errors.nature}
              helperText={errors.nature}
              onChange={(e) => set_Article_Value("nature", e.target.value as string)}
              renderValue={(value) => value as string}
              MenuProps={{
                slotProps: {
                  paper: { sx: { maxHeight: 400 } },
                  list: { sx: { py: 0 } },
                },
              }}
            >
              {natureItems}
            </MuiSelect>
          </>
        }
      />
      <PeriodeDialog
        open={periodeOpen}
        onClose={handleClosePeriode}
        dateDeb={dateDeb}
        dateFin={dateFin}
        setDateDeb={setDateDeb}
        setDateFin={setDateFin}
        onExecuteClick={handle_Execute_Periode}
      />
      <Stored_Proc_List
        spName={spName}
        open={statsOpen}
        onClose={handleCloseStats}
        title={title}
        params={params}
      />
    </>
  );
};

export default Article_Show;
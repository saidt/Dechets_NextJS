"use client";

import { getResponseData } from "@/lib/html";
import { GenericMemListPage, GenericMemListPageProps } from "@/components/datatable/GenericMemListPage";
import { Column } from "@/lib/types";
import { useSession } from "next-auth/react";
//import { consoleInfo } from "@/lib/clientFileLog";
import { fetch_Reglement_Dechet_Reste_A_Verser } from "@/fetch/reglement-dechet";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { clientError } from "@/lib/error";
import { useAppContext } from "@/app/context/AppContext";

export type Reste_A_Verser_Type = {
  ANNEE: number;
  MOIS: number;
  NUMERO: number;
  DATE_PIECE: Date;
  CLIENT_CODE: string;
  CLIENT_RAISON_SOCIALE: string;
  MONTANT: number;
  MONTANT_VERSE: number;
  RESTE_A_VERSER: number;
};

export interface RdravMemListPageProps extends Omit<GenericMemListPageProps<Reste_A_Verser_Type>, "fetchAllData"> {
}

const Reglement_Dechet_Reste_A_Verser = (props: RdravMemListPageProps) => {

  const { data: session, status } = useSession()
  const router =  useRouter()
  const { getCurrentUrl } = useAppContext();
  const curUrl = getCurrentUrl()

  useEffect(() => {
    if (status !== "loading" && !session) {
      clientError("GenericShowPage: session introuvable", null, curUrl, router);
    }
  }, [status, session, curUrl, router]); 

  async function fetchAllData() {
    try {
      const response = await fetch_Reglement_Dechet_Reste_A_Verser()
      const data : Reste_A_Verser_Type[] = await getResponseData(response, 'Reglement_Dechet_Reste_A_Verser api error')
      //consoleInfo('Reglement_Dechet_Reste_A_Verser fetchAllData data ', data)
      return data;
    }
    catch (err) {
      throw err;
    }
  }

  const columns: Column<Reste_A_Verser_Type>[] = [
    { 
      accessor: 'ANNEE' as keyof Reste_A_Verser_Type,
      header: 'Année' , 
      width: 100,
      meta: { printed: true, printWidth: 100 },
    },
    { 
      accessor: 'MOIS' as keyof Reste_A_Verser_Type,
      header: 'Mois' , 
      width: 100,
      meta: { printed: true, printWidth: 100 },
    },
    { 
      accessor: 'NUMERO' as keyof Reste_A_Verser_Type,
      header: 'Numéro',
      width: 100,
      meta: { isPrimaryKey: true, printed: true, printWidth: 100 }
    },
    { 
      accessor: 'DATE_PIECE' as keyof Reste_A_Verser_Type,
      header: 'Date',
      width: 150,
      meta: { printed: true, printWidth: 150 }
    },
    { 
      accessor: 'CLIENT_CODE' as keyof Reste_A_Verser_Type,
      header: 'Client' , 
      width: 100,
      meta: { printed: true, printWidth: 100 },
    },
    { 
      accessor: 'CLIENT_RAISON_SOCIALE' as keyof Reste_A_Verser_Type,
      header: 'Raison sociale' , 
      width: 250,
      meta: { printed: true, printWidth: 250 },
    },
    { 
      accessor: 'MONTANT' as keyof Reste_A_Verser_Type,
      header: 'Montant' , 
      width: 100,
      meta: { decimals: 2, printed: true, printWidth: 100 },
    },
    { 
      accessor: 'MONTANT_VERSE' as keyof Reste_A_Verser_Type,
      header: 'MT versé' , 
      width: 100,
      meta: { decimals: 2, printed: true, printWidth: 100 },
    },
    { 
      accessor: 'RESTE_A_VERSER' as keyof Reste_A_Verser_Type,
      header: 'Reste' , 
      width: 100,
      meta: { decimals: 2, printed: true, printWidth: 100 },
    },
  ];

  return (
    <GenericMemListPage<Reste_A_Verser_Type> {...props}
      title={`Reste à verser des réglements déchets`}
      columns={columns}
      isModalList={false}
      fetchAllData={fetchAllData}
    />
  )
};

export default Reglement_Dechet_Reste_A_Verser;
"use client";

import {
  log_Columns,
  LOG_LIST_TITLE,
  LOG_TABLE_NAME,
  LOG_DEFAULT_SORT,
  Log_Type,
  log_Mobile_Columns,
} from "@/types/log-db";
import { GenericListPage } from "@/components/datatable/GenericListPage";
import { CmListProps, Filter, TableState } from "@/lib/types";
import TitleCard from "@/components/shared/TitleCard";
import { NextResponse } from "next/server";
import { fetch_All_Log_List, fetch_Log_List } from "@/fetch/log-db";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { firstDayOfMonthOffset } from "@/lib/date-utils";

dayjs.extend(utc);

const Log_Db_List = (props: CmListProps<Log_Type>) => {
  const initialFilter: Filter<Log_Type> = 
    props.initialFilter ?? { date_oper: `>=${dayjs.utc(firstDayOfMonthOffset(-1)).format("DD/MM/YYYY")}` };

  async function fetchRows(
    tableState: TableState<Log_Type>
  ): Promise<NextResponse> {
    return await fetch_Log_List(tableState);
  }

  async function fetchAllRows(
    tableState: TableState<Log_Type>
  ): Promise<NextResponse> {
    return await fetch_All_Log_List(tableState);
  }
  
  return (
    <TitleCard title={ LOG_LIST_TITLE }>
      <GenericListPage<Log_Type> {...props}
        readOnly
        tableName={ LOG_TABLE_NAME }
        title={ LOG_LIST_TITLE }
        columns={ log_Columns }
        mobileColumns={log_Mobile_Columns}
		    initialSort={ LOG_DEFAULT_SORT }
        initialFilter={initialFilter}
        fetchData={fetchRows}
        fetchAllData={fetchAllRows}
        getId={(log: Log_Type) => log.id }
      />
    </TitleCard>
  )
};

export default Log_Db_List;
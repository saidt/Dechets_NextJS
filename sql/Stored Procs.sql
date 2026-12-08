alter procedure [dbo].[ARTICLE_BAROUDI_SOLDE_DECHET] 
	@DateFin T_DATE_TIME,
	@TypeMetal varchar(3) -- CU, ALU
as
begin
------------------------------------------------------------
  set nocount on;
------------------------------------------------------------
  declare @TmpTable table (
    TYPE_PCE T_CODE10,
    NUMERO T_CODE15,
    DATE_PIECE T_DATE_TIME,
    CLIENT_CODE T_CODE15,
    CLIENT_RAISON_SOCIALE T_DESIGNATION,
    ARTICLE_CODE T_CODE20,
    ARTICLE_DESIGNATION T_DESIGNATION,
    QUANTITE T_QTE_15_3,
    COEFF numeric(6, 2),
    QTE_NET T_QTE_15_3,
    TYPE_METAL varchar(3),
    SOLDE_FIN T_QTE_15_3
  )
------------------------------------------------------------
   declare @ArticleCode T_CODE20
   declare @Msg nvarchar(max)
   declare @ClientCode T_CODE15 = 'CL01391'
   declare @CodeCli T_NUMERO = 1391
   declare @CodeCliCunext T_NUMERO = 1658
   declare @CodeCliNordSchrott T_NUMERO = 1370
   declare @DateDeb T_DATE_TIME
------------------------------------------------------------
  insert into @TmpTable
  select TYPE_PCE,
		 NUMERO,
		 DATE_PIECE,
		 CLIENT_CODE,
		 CLIENT_RAISON_SOCIALE,
		 ARTICLE_CODE,
		 ARTICLE_DESIGNATION,
		 QUANTITE,
		 COEFF,
		 QTE_NET,
		 TYPE_METAL,
		 0
  from   dbo.d_ARTICLE_BAROUDI_SOLDE_DECHET(@DateFin, @TypeMetal)
  order by DATE_PIECE, NUMERO
------------------------------------------------------------
  declare @SoldeFin T_QTE_15_3 = 0,
          @TypePce T_CODE10,
		  @Numero T_CODE15,
          @QteNet T_QTE_15_3
------------------------------------------------------------
  declare Curseur_ABSDTM cursor for
  select TYPE_PCE,
		 NUMERO,
		 QTE_NET
  from   @TmpTable
  order by DATE_PIECE, NUMERO
  
  open Curseur_ABSDTM
  fetch next from Curseur_ABSDTM into @TypePce, @Numero, @QteNet
  while @@FETCH_STATUS <> -1 begin
  
	set @SoldeFin=@SoldeFin+@QteNet

	if @Numero is null begin
		update @TmpTable
		set    SOLDE_FIN = @SoldeFin
		where  TYPE_PCE = @TypePce
		and    NUMERO is null
    end
	else begin
  	  update @TmpTable
	  set    SOLDE_FIN = @SoldeFin
	  where  TYPE_PCE = @TypePce
	  and    NUMERO = @Numero	
	end

    fetch next from Curseur_ABSDTM into @TypePce, @Numero, @QteNet
  end
  close Curseur_ABSDTM
  deallocate Curseur_ABSDTM
------------------------------------------------------------
  select *
  from   @TmpTable
  order by DATE_PIECE, NUMERO
------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[CLIENT_DECHET_RESTE_A_PAYER]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[CLIENT_DECHET_RESTE_A_PAYER]
   @Code T_CODE15
AS
begin
------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   select YEAR(DATE_PIECE) as ANNEE,
          MONTH(DATE_PIECE) as MOIS,
          NUMERO,
          DATE_PIECE,
		  CLIENT_CODE,
		  CLIENT_RAISON_SOCIALE,
          MONTANT,
          MONTANT_REGLE,
          (MONTANT-MONTANT_REGLE) as RESTE_A_REGLER
   from   SORTIE_DECHET with (nolock) 
   where  MONTANT <> MONTANT_REGLE
   and    CLIENT_CODE = @Code
   order  by DATE_PIECE, NUMERO
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Client_Dechet_Sld_Ini_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Client_Dechet_Sld_Ini_Delete]
      @Id int,
      @Article_Code T_CODE20,
      @Client_Code T_CODE15,
      @Date_Debut T_DATE_TIME,
      @Quantite T_QTE_15_3,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
 if @Valide = 'O' begin
      throw 50000, 'Ce solde intial client déchet a été validé et ne peut ête supprimé', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Debut))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
    return
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Client_Dechet_Sld_Ini_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Client_Dechet_Sld_Ini_Insert]
      @Id int,
      @Article_Code T_CODE20,
      @Client_Code T_CODE15,
      @Date_Debut T_DATE_TIME,
      @Quantite T_QTE_15_3,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Debut))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Client_Dechet_Sld_Ini_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Client_Dechet_Sld_Ini_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Article_Code_Delete T_CODE20,
      @Article_Code_Insert T_CODE20,
      @Client_Code_Delete T_CODE15,
      @Client_Code_Insert T_CODE15,
      @Date_Debut_Delete T_DATE_TIME,
      @Date_Debut_Insert T_DATE_TIME,
      @Quantite_Delete T_QTE_15_3,
      @Quantite_Insert T_QTE_15_3,
      @Valide_Delete T_OUI_NON,
      @Valide_Insert T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
      throw 50000, 'Ce solde initial client déchet a été validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Debut_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Debut_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[CLIENT_DECHET_SOLDE_SOR_DETAIL]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[CLIENT_DECHET_SOLDE_SOR_DETAIL]
   @Code T_CODE15
AS
begin
------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   select * from dbo.d_CLIENT_DECHET_SOLDE_SOR_DETAIL(@Code)
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[CLIENT_DECHET_SOLDE_SOR_RESUME]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[CLIENT_DECHET_SOLDE_SOR_RESUME]
   @Code T_CODE15
AS
begin
------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   select dbo.d_CLIENT_DECHET_SOLDE_SOR_RESUME(@Code) as SOLDE_RESUME
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Envoi_Frs_Dechet_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Envoi_Frs_Dechet_Delete]
      @Id int,
      @Article_Code T_CODE20,
      @Annee T_ANNEE,
      @No_Dos_Exp T_NUMERO,
      @No_Cmd_Exp T_NUMERO,
      @Date_Cmd T_DATE_TIME,
      @Quantite T_QUANTITE,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Cet envoi déchets au fournisseur a été validé et ne peut ête supprimé', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Cmd))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Envoi_Frs_Dechet_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Envoi_Frs_Dechet_Insert]
      @Id int,
      @Article_Code T_CODE20,
      @Annee T_ANNEE,
      @No_Dos_Exp T_NUMERO,
      @No_Cmd_Exp T_NUMERO,
      @Date_Cmd T_DATE_TIME,
      @Quantite T_QUANTITE,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Cmd))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[ENVOI_FRS_DECHET_RESTE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[ENVOI_FRS_DECHET_RESTE]
as
begin
------------------------------------------------------------
  set nocount on;
------------------------------------------------------------
  select * from dbo.d_ENVOI_FRS_DECHET_RESTE() 
------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Envoi_Frs_Dechet_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Envoi_Frs_Dechet_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Article_Code_Delete T_CODE20,
      @Article_Code_Insert T_CODE20,
      @Annee_Delete T_ANNEE,
      @Annee_Insert T_ANNEE,
      @No_Dos_Exp_Delete T_NUMERO,
      @No_Dos_Exp_Insert T_NUMERO,
      @No_Cmd_Exp_Delete T_NUMERO,
      @No_Cmd_Exp_Insert T_NUMERO,
      @Date_Cmd_Delete T_DATE_TIME,
      @Date_Cmd_Insert T_DATE_TIME,
      @Quantite_Delete T_QUANTITE,
      @Quantite_Insert T_QUANTITE,
      @Valide_Delete T_OUI_NON,
      @Valide_Insert T_OUI_NON
AS
begin
------------------------------------------------------------
  set nocount on;
------------------------------------------------------------
   if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
      throw 50000, 'Cet envoi déchets au fournisseur a été validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Cmd_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Cmd_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[ExampleJsonInsert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[ExampleJsonInsert]
    @Json NVARCHAR(MAX)
AS
BEGIN
------------------------------------------------------------
  set nocount on;
------------------------------------------------------------
  exec dbo.GenericJsonInsert 'Example', @Json
  SELECT @@IDENTITY AS NewIdentity, @@ROWCOUNT AS RowsAffected;
------------------------------------------------------------
END
GO
/****** Object:  StoredProcedure [dbo].[ExampleJsonUpdate]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[ExampleJsonUpdate]
    @UserId Int,
	@Json NVARCHAR(MAX)
AS
BEGIN
------------------------------------------------------------
	set nocount on;
------------------------------------------------------------
	DECLARE @WhereCondition NVARCHAR(MAX) = 'UserId='+Str(@UserId)
	exec dbo.GenericJsonUpdate 'Example', @Json, @WhereCondition
    
    -- Return success message
	SELECT @UserId as UserId, @@ROWCOUNT AS RowsAffected;
END
GO
/****** Object:  StoredProcedure [dbo].[GenericJsonInsert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[GenericJsonInsert]
    @TableName nvarchar(256),
	@Json NVARCHAR(MAX)
AS
BEGIN
------------------------------------------------------------
	set nocount on;
------------------------------------------------------------
    -- Validate JSON
    IF ISJSON(@Json) = 0 BEGIN
        RAISERROR('Invalid JSON format', 16, 1);
        RETURN;
    END

	declare @ColumnExists bit

	select @ColumnExists = dbo.ColumnExists(@TableName, 'Created_At')
	if @ColumnExists = 1 begin
		if JSON_VALUE(@json, '$.Created_At') IS NULL begin
		  set @Json = JSON_MODIFY(@Json, '$.Created_At', FORMAT(GETDATE(), 'dd/MM/yyyy HH:mm:ss'));
		end
	end

	DECLARE @SQL NVARCHAR(MAX) = dbo.d_SQL_Insert(@TableName, @Json)
    
    -- Execute dynamic SQL
    EXEC sp_executesql @SQL
END
GO
/****** Object:  StoredProcedure [dbo].[GenericJsonUpdate]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[GenericJsonUpdate]
    @TableName nvarchar(256),
	@Json NVARCHAR(MAX),
	@whereCondition NVARCHAR(MAX)
AS
BEGIN
------------------------------------------------------------
	set nocount on;
------------------------------------------------------------
    -- Validate JSON
    IF ISJSON(@Json) = 0 BEGIN
        RAISERROR('Invalid JSON format', 16, 1);
        RETURN;
    END

	DECLARE @SQL NVARCHAR(MAX);
	DECLARE @exists BIT;

	SET @sql = N'
		IF EXISTS (SELECT 1 FROM '+@TableName+' WHERE ' + @whereCondition + N')
			SET @exists = 1;
		ELSE
			SET @exists = 0;';

	EXEC sp_executesql @sql, N'@exists BIT OUTPUT', @exists OUTPUT;

	IF @exists = 0 begin
        RAISERROR('Row not found', 16, 1);
        RETURN;
    END

	declare @ColumnExists bit

	select @ColumnExists = dbo.ColumnExists(@TableName, 'Updated_At')
	if @ColumnExists = 1 begin
		if JSON_VALUE(@json, '$.Updated_At') IS NULL begin
		  set @Json = JSON_MODIFY(@Json, '$.Updated_At', FORMAT(GETDATE(), 'dd/MM/yyyy HH:mm:ss'));
		end
	end

	set @SQL = dbo.d_SQL_Update(@TableName, @Json, @WhereCondition)
    
    -- Execute dynamic SQL
    EXEC sp_executesql @SQL
END
GO
/****** Object:  StoredProcedure [dbo].[GetNavigationData]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[GetNavigationData]
    --@SchemaName NVARCHAR(128),
    @TableName NVARCHAR(128),
    @IdColumn NVARCHAR(128),
    @IdValue SQL_VARIANT,
    @WhereClause NVARCHAR(MAX) = NULL,
    @OrderBy NVARCHAR(MAX)
AS
BEGIN
------------------------------------------------------------
	set nocount on;
------------------------------------------------------------    
    DECLARE @SQL NVARCHAR(MAX);
    DECLARE @FullTableName NVARCHAR(256);
    DECLARE @WhereCondition NVARCHAR(MAX);
    
    --SET @FullTableName = QUOTENAME(@SchemaName) + '.' + QUOTENAME(@TableName);
	SET @FullTableName = @TableName;
    
    SET @WhereCondition = CASE 
        WHEN @WhereClause IS NULL OR @WhereClause = '' THEN '1=1'
        ELSE @WhereClause
    END;
    
    declare @NavigationResults TABLE (
        RowType VARCHAR(20),
        RowNum INT,
        RowId NVARCHAR(256)
    );
    
    SET @SQL = N'
		WITH OrderedRows AS (
			SELECT *,
				ROW_NUMBER() OVER (ORDER BY ' + @OrderBy + ') AS RowNum,
				COUNT(*) OVER () AS TotalRows
			FROM ' + @FullTableName + '
			WHERE ' + @WhereCondition + '
		),
		CurrentRow AS (
			SELECT RowNum, TotalRows
			FROM OrderedRows
			WHERE ' + QUOTENAME(@IdColumn) + ' = @IdVal
		)
		SELECT 
			''First'' AS RowType,
			o.RowNum,
			(SELECT '+@IdColumn+' FROM OrderedRows WHERE RowNum = o.RowNum) AS RowId
		FROM OrderedRows o
		WHERE o.RowNum = 1
    
		UNION ALL
    
		SELECT 
			''Previous'' AS RowType,
			o.RowNum,
			(SELECT '+@IdColumn+' FROM OrderedRows WHERE RowNum = o.RowNum) AS RowId
		FROM OrderedRows o
		CROSS JOIN CurrentRow c
		WHERE o.RowNum = c.RowNum - 1
    
		UNION ALL
    
		SELECT 
			''Current'' AS RowType,
			o.RowNum,
			(SELECT '+@IdColumn+' FROM OrderedRows WHERE RowNum = o.RowNum) AS RowId
		FROM OrderedRows o
		CROSS JOIN CurrentRow c
		WHERE o.RowNum = c.RowNum
    
		UNION ALL
    
		SELECT 
			''Next'' AS RowType,
			o.RowNum,
			(SELECT '+@IdColumn+' FROM OrderedRows WHERE RowNum = o.RowNum) AS RowId
		FROM OrderedRows o
		CROSS JOIN CurrentRow c
		WHERE o.RowNum = c.RowNum + 1
    
		UNION ALL
    
		SELECT 
			''Last'' AS RowType,
			o.RowNum,
			(SELECT '+@IdColumn+' FROM OrderedRows WHERE RowNum = o.RowNum) AS RowId
		FROM OrderedRows o
		CROSS JOIN CurrentRow c
		WHERE o.RowNum = c.TotalRows;
		';
    
    EXEC sp_executesql @SQL, N'@IdVal SQL_VARIANT',  @IdVal = @IdValue;
END;
GO
/****** Object:  StoredProcedure [dbo].[IMPORT_IMA_ERP_DECHET_ROLES]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[IMPORT_IMA_ERP_DECHET_ROLES]
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
  declare @temp_IIEU_Prog table (
    NOM_SCHEMA T_CODE10,
	NOM_PROG T_DESIGNATION
  )
-------------------------------------------------------------
  declare @temp_IIEU_User table (
    USER_ID T_CODE20
  )
-------------------------------------------------------------
  declare @temp_IIEU_User_Role table (
    USER_ID T_CODE20,
	role varchar(60)
  )
-------------------------------------------------------------
  insert into @temp_IIEU_Prog
  select 'dbo', NOM_PROG
  from   IMA_ERP.dbo.PROG (nolock)
  where NOM_PROG in (
	'CLIENT_DECHET',
	--'UNITE',
	'SORTIE_DECHET',
	'REGLEMENT_DECHET',
	'VERSEMENT_DECHET',
	'STAT_SORTIE_DECHET_TOUS_DETAIL',
	'SORTIE_DECHET_LIGNE',
	'REGLEMENT_DECHET_LIGNE',
	'STAT_SORTIE_DECHET_CLIENT_UN_DETAIL',
	'VERSEMENT_DECHET_LIGNE',
	'RETOUR_DECHET',
	'RETOUR_DECHET_LIGNE',
	'ARTICLE_DECHET',
	--'UNITE_CONVERSION',
	'SORTIE_DECHET_DETAIL',
	'ENVOI_FRS_DECHET',
	'CLIENT_DECHET_SLD_INI',
	'ARTICLE_DECHET_COEFF',
	'PESEE',
	'STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL'
  )
-------------------------------------------------------------
  insert into @temp_IIEU_User
  select distinct CODE_UTIL
  from IMA_ERP.dbo.UTIL_PROG UP (nolock)
  where exists(select 1
               from   @temp_IIEU_Prog TP
			   where  TP.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    TP.NOM_PROG = UP.NOM_PROG)
-------------------------------------------------------------
  delete from @temp_IIEU_User
  where USER_ID = 'HICHAMS'
-------------------------------------------------------------
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.LIST'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG)
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.SHOW'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG)
-------------------------------------------------------------
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.ADD'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG
			   and    UP.PEUT_AJOUTER='O')
-------------------------------------------------------------
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.UPDATE'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG
			   and    UP.PEUT_MODIFIER='O')
-------------------------------------------------------------
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.DELETE'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG
			   and    UP.PEUT_SUPPRIMER='O')
-------------------------------------------------------------
  insert into @temp_IIEU_User_Role
  select USER_ID, trim(P.NOM_SCHEMA)+'.'+trim(P.NOM_PROG)+'.PRINT'
  from @temp_IIEU_Prog P,
       @temp_IIEU_User U
  where exists(select 1
               from   IMA_ERP.dbo.UTIL_PROG UP (nolock)
			   where  U.USER_ID = UP.CODE_UTIL
			   and    P.NOM_SCHEMA = UP.NOM_SCHEMA
			   and    P.NOM_PROG = UP.NOM_PROG
			   and    UP.PEUT_IMPRIMER='O')
-------------------------------------------------------------
  insert into USER_ (ID)
  select USER_ID
  from @temp_IIEU_User T
  where not exists(select 1
                   from   USER_ U (nolock)
				   where  T.USER_ID = U.ID)
-------------------------------------------------------------
  insert into USER_ROLE
  select USER_ID, ROLE
  from @temp_IIEU_User_Role T
  where not exists(select 1
                   from   USER_ROLE UR (nolock)
				   where  T.USER_ID = UR.USER_ID
				   and    T.role = UR.ROLE_ID)
-------------------------------------------------------------
  select * from @temp_IIEU_Prog
  select * from @temp_IIEU_User
  select * from @temp_IIEU_User_Role
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[IMPORT_IMA_ERP_DECHETS]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[IMPORT_IMA_ERP_DECHETS]
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
  declare @Numero T_NUMERO
-------------------------------------------------------------
  begin transaction
-------------------------------------------------------------
  --print 'update PERIODE'
  update PERIODE
  set    DATE_DEB = '01/01/2023',
         DATE_FIN = '31/12/2050' 
  where  CODE = 'PERIODE'
-------------------------------------------------------------
  --print 'update CLIENT_DECHET'
  update CLIENT_DECHET
  set    SOLDE_DECHET = 0,
         ACOMPTE = 0
-------------------------------------------------------------
  --print 'update SORTIE_DECHET'
  update SORTIE_DECHET
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update RETOUR_DECHET'
  update RETOUR_DECHET
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update ENVOI_FRS_DECHET'
  update ENVOI_FRS_DECHET
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update CLIENT_DECHET_SLD_INI'
  update CLIENT_DECHET_SLD_INI
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update REGLEMENT_DECHET'
  update REGLEMENT_DECHET
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update VERSEMENT_DECHET'
  update VERSEMENT_DECHET
  set    VALIDE = 'N'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from VERSEMENT_DECHET_LIGNE'
  delete from VERSEMENT_DECHET_LIGNE

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from VERSEMENT_DECHET'
  delete from VERSEMENT_DECHET

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from REGLEMENT_DECHET_LIGNE'
  delete from REGLEMENT_DECHET_LIGNE

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from REGLEMENT_DECHET'
  delete from REGLEMENT_DECHET

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from SORTIE_DECHET_LIGNE'
  delete from SORTIE_DECHET_LIGNE

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from SORTIE_DECHET_DETAIL'
  delete from SORTIE_DECHET_DETAIL

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from SORTIE_DECHET'
  delete from SORTIE_DECHET

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from PESEE'
  delete from PESEE

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from RETOUR_DECHET_LIGNE'
  delete from RETOUR_DECHET_LIGNE

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from RETOUR_DECHET'
  delete from RETOUR_DECHET

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from ENVOI_FRS_DECHET'
  delete from ENVOI_FRS_DECHET
  
  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'delete from CLIENT_DECHET_SLD_INI'
  delete from CLIENT_DECHET_SLD_INI

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'insert into CLIENT_DECHET'
  insert into CLIENT_DECHET (CODE, RAISON_SOCIALE)
  select CODE, RAISON_SOCIALE
  from IMA_ERP.dbo.CLIENT_DECHET CD with (nolock)
  where not exists(select CODE
                   from   CLIENT_DECHET CD2 with (nolock)
				   where  CD.CODE = CD2.CODE)


  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'insert into PESEE'
  insert into PESEE (NUMERO_1, DATE_1, HEURE_1, NUMERO_2, DATE_2, HEURE_2, CLIENT_RAISON_SOCIALE, FRS_RAISON_SOCIALE, ARTICLE_DESIGNATION, IMMATRICULATION, POIDS_BRUT, TARE, SENS)
  select NUMERO_1, DATE_1, HEURE_1, NUMERO_2, DATE_2, HEURE_2, CLIENT_RAISON_SOCIALE, FRS_RAISON_SOCIALE, ARTICLE_DESIGNATION, IMMATRICULATION, POIDS_BRUT, TARE, SENS
  from IMA_ERP.dbo.PESEE with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  SET IDENTITY_INSERT SORTIE_DECHET ON;

  --print 'insert into SORTIE_DECHET'
  insert into SORTIE_DECHET (NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, MONTANT, MONTANT_REGLE, VALIDE, CONTROLE)
  select NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, 0, 0, 'N', CONTROLE
  from IMA_ERP.dbo.SORTIE_DECHET with (nolock);

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end

  SET IDENTITY_INSERT SORTIE_DECHET OFF;

  select @Numero = max(NUMERO)
  from SORTIE_DECHET (nolock)

  DBCC CHECKIDENT ('SORTIE_DECHET', RESEED, @Numero);
-------------------------------------------------------------
  DBCC CHECKIDENT ('SORTIE_DECHET_LIGNE', RESEED, 0);

  --print ' insert into SORTIE_DECHET_LIGNE'
  insert into SORTIE_DECHET_LIGNE (SORTIE_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, QUANTITE, UNITE, PRIX_VENTE, MONTANT, PESEE_NUMERO)
  select SORTIE_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, QUANTITE, UNITE, PRIX_VENTE, 0, PESEE_NUMERO
  from IMA_ERP.dbo.SORTIE_DECHET_LIGNE with (nolock)
  
  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  DBCC CHECKIDENT ('SORTIE_DECHET_DETAIL', RESEED, 0);

  --print 'insert into SORTIE_DECHET_DETAIL'
  insert into SORTIE_DECHET_DETAIL (SORTIE_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, POIDS, ML, PRIX_VENTE, MONTANT)
  select SORTIE_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, POIDS, ML, PRIX_VENTE, 0
  from IMA_ERP.dbo.SORTIE_DECHET_DETAIL with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  SET IDENTITY_INSERT RETOUR_DECHET ON;

  --print 'insert into RETOUR_DECHET'
  insert into RETOUR_DECHET (NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, DATE_SORTIE, MONTANT, MONTANT_REGLE, VALIDE, CONTROLE)
  select NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, DATE_SORTIE, 0, 0, 'N', CONTROLE
  from IMA_ERP.dbo.RETOUR_DECHET with (nolock);

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end

  SET IDENTITY_INSERT RETOUR_DECHET OFF;

  select @Numero = max(NUMERO)
  from RETOUR_DECHET (nolock)

  DBCC CHECKIDENT ('RETOUR_DECHET', RESEED, @Numero);
-------------------------------------------------------------
  DBCC CHECKIDENT ('RETOUR_DECHET_LIGNE', RESEED, 0);
  
  --print 'insert into RETOUR_DECHET_LIGNE'
  insert into RETOUR_DECHET_LIGNE (RETOUR_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, QUANTITE, UNITE, PRIX_VENTE, MONTANT)
  select RETOUR_DECHET_NUMERO, LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_DESIGNATION, QUANTITE, UNITE, PRIX_VENTE, 0
  from IMA_ERP.dbo.RETOUR_DECHET_LIGNE with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end

-------------------------------------------------------------
  DBCC CHECKIDENT ('ENVOI_FRS_DECHET', RESEED, 0);
  
  --print 'insert into ENVOI_FRS_DECHET'
  insert into ENVOI_FRS_DECHET (ANNEE, NO_DOS_EXP, NO_CMD_EXP, DATE_CMD, ARTICLE_CODE, QUANTITE)
  select ANNEE, NO_DOS_EXP, NO_CMD_EXP, DATE_CMD, ARTICLE_CODE, QUANTITE
  from IMA_ERP.dbo.ENVOI_FRS_DECHET with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  SET IDENTITY_INSERT REGLEMENT_DECHET ON;

  --print 'insert into REGLEMENT_DECHET'
  insert into REGLEMENT_DECHET (NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, MONTANT, MONTANT_REGLE, MONTANT_VERSE, VALIDE)
  select NUMERO, CLIENT_CODE, CLIENT_RAISON_SOCIALE, DATE_PIECE, MONTANT, 0, 0, 'N'
  from IMA_ERP.dbo.REGLEMENT_DECHET with (nolock);

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end

  SET IDENTITY_INSERT REGLEMENT_DECHET OFF;

  select @Numero = max(NUMERO)
  from REGLEMENT_DECHET (nolock)

  DBCC CHECKIDENT ('REGLEMENT_DECHET', RESEED, @Numero);
-------------------------------------------------------------
  DBCC CHECKIDENT ('REGLEMENT_DECHET_LIGNE', RESEED, 0);

  --print 'insert into REGLEMENT_DECHET_LIGNE'
  insert into REGLEMENT_DECHET_LIGNE (REGLEMENT_DECHET_NUMERO, SORTIE_DECHET_NUMERO, MONTANT)
  select REGLEMENT_DECHET_NUMERO, SORTIE_DECHET_NUMERO, MONTANT
  from IMA_ERP.dbo.REGLEMENT_DECHET_LIGNE with (nolock)
  
  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  SET IDENTITY_INSERT VERSEMENT_DECHET ON;
  
  --print 'insert into VERSEMENT_DECHET'
  insert into VERSEMENT_DECHET (NUMERO, DATE_PIECE, VALIDE)
  select NUMERO, DATE_PIECE, 'N'
  from IMA_ERP.dbo.VERSEMENT_DECHET with (nolock);
  
  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end

  SET IDENTITY_INSERT VERSEMENT_DECHET OFF;

  select @Numero = max(NUMERO)
  from VERSEMENT_DECHET (nolock)

  DBCC CHECKIDENT ('VERSEMENT_DECHET', RESEED, @Numero);
-------------------------------------------------------------
  DBCC CHECKIDENT ('VERSEMENT_DECHET_LIGNE', RESEED, 0);
  
  --print 'insert into VERSEMENT_DECHET_LIGNE'
  insert into VERSEMENT_DECHET_LIGNE (VERSEMENT_DECHET_NUMERO, REGLEMENT_DECHET_NUMERO, MONTANT)
  select VERSEMENT_DECHET_NUMERO, REGLEMENT_DECHET_NUMERO, MONTANT
  from IMA_ERP.dbo.VERSEMENT_DECHET_LIGNE with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  DBCC CHECKIDENT ('CLIENT_DECHET_SLD_INI', RESEED, 0);
  
  --print 'insert into CLIENT_DECHET_SLD_INI'
  insert into CLIENT_DECHET_SLD_INI (ARTICLE_CODE, CLIENT_CODE, DATE_DEBUT, QUANTITE, VALIDE)
  select ARTICLE_CODE, CLIENT_CODE, DATE_DEBUT, QUANTITE, VALIDE
  from IMA_ERP.dbo.CLIENT_DECHET_SLD_INI with (nolock)

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update VERSEMENT_DECHET'
  update VERSEMENT_DECHET
  set    VALIDE = VD.VALIDE
  from   IMA_ERP.dbo.VERSEMENT_DECHET VD with (nolock)
  where  VERSEMENT_DECHET.NUMERO = VD.NUMERO

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update REGLEMENT_DECHET'
  update REGLEMENT_DECHET
  set    VALIDE = RD.VALIDE
  from   IMA_ERP.dbo.REGLEMENT_DECHET RD with (nolock)
  where  REGLEMENT_DECHET.NUMERO = RD.NUMERO

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update SORTIE_DECHET'
  update SORTIE_DECHET
  set    VALIDE = SD.VALIDE
  from   IMA_ERP.dbo.SORTIE_DECHET SD with (nolock)
  where  SORTIE_DECHET.NUMERO = SD.NUMERO

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update RETOUR_DECHET'
  update RETOUR_DECHET
  set    VALIDE = RD.VALIDE
  from   IMA_ERP.dbo.RETOUR_DECHET RD with (nolock)
  where  RETOUR_DECHET.NUMERO = RD.NUMERO

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  --print 'update PERIODE'
  update PERIODE
  set    DATE_DEB = P.DATE_DEB,
         DATE_FIN = P.DATE_FIN
  from   IMA_ERP.dbo.PARAM P with (nolock)
  where  CODE = 'PERIODE'
  and    P.CODE_PARAM = 'PERIODE'

  if @@ERROR <> 0 begin
    rollback transaction
    return 
  end
-------------------------------------------------------------
  commit transaction
  --rollback transaction
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[IMPORT_IMA_ERP_PESEES]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[IMPORT_IMA_ERP_PESEES]
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
  insert into PESEE (NUMERO_1, DATE_1, HEURE_1, NUMERO_2, DATE_2, HEURE_2, CLIENT_RAISON_SOCIALE, FRS_RAISON_SOCIALE, ARTICLE_DESIGNATION, IMMATRICULATION, POIDS_BRUT, TARE, SENS)
  select NUMERO_1, DATE_1, HEURE_1, NUMERO_2, DATE_2, HEURE_2, CLIENT_RAISON_SOCIALE, FRS_RAISON_SOCIALE, ARTICLE_DESIGNATION, IMMATRICULATION, POIDS_BRUT, TARE, SENS
  from IMA_ERP.dbo.PESEE with (nolock)
  where not exists(select 1
                   from PESEE P (nolock)
				   where PESEE.NUMERO_1 = P.NUMERO_1)
-------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[MajUtilPasswordHash]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[MajUtilPasswordHash]
   @UserId T_CODE20,
   @Password varchar(100)
as   
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   update USER_
   set PSW_HASH=SUBSTRING(master.dbo.fn_varbintohexstr(HASHBYTES('SHA2_256', @Password)), 3, 64)
   where ID = @UserId    
end;
GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Delete]
      @Numero int,
      @Client_Code T_CODE15,
      @Date_Piece T_DATE_TIME,
      @Client_Raison_Sociale T_DESIGNATION,
      @Montant T_MONTANT,
      @Montant_Regle T_MONTANT,
      @Montant_Verse T_MONTANT,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
	  throw 50000, 'Ce réglement déchet a été validé et ne peut ête supprimé', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    ACOMPTE=ACOMPTE-(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Insert]
      @Numero int,
      @Client_Code T_CODE15,
      @Date_Piece T_DATE_TIME,
      @Client_Raison_Sociale T_DESIGNATION,
      @Montant T_MONTANT,
      @Montant_Regle T_MONTANT,
      @Montant_Verse T_MONTANT,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce réglement déchet est validé et ne peut ête insérée', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    ACOMPTE=ACOMPTE+@Montant-@Montant_Regle
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Ligne_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Ligne_Delete]
      @Id int,
      @Reglement_Dechet_Numero int,
      @Sortie_Dechet_Numero int,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   declare @Valide T_OUI_NON = (select Valide 
                                from   REGLEMENT_DECHET with (nolock)
	                            where  NUMERO = @Reglement_Dechet_Numero)
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce réglement déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   REGLEMENT_DECHET with (nolock)
	                                  where  NUMERO = @Reglement_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE-@Montant
     where  NUMERO = @Reglement_Dechet_Numero
  end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update SORTIE_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE-@Montant
     where  NUMERO = @Sortie_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Ligne_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Ligne_Insert]
      @Id int,
      @Reglement_Dechet_Numero int,
      @Sortie_Dechet_Numero int,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   REGLEMENT_DECHET with (nolock)
	   where  NUMERO = @Reglement_Dechet_Numero) = 'O' begin
      throw 50000, 'Ce réglement déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   REGLEMENT_DECHET with (nolock)
	                                  where  NUMERO = @Reglement_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE+@Montant
     where  NUMERO = @Reglement_Dechet_Numero
  end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update SORTIE_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE+@Montant
     where  NUMERO = @Sortie_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Ligne_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Ligne_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Reglement_Dechet_Numero_Delete int,
      @Reglement_Dechet_Numero_Insert int,
      @Sortie_Dechet_Numero_Delete int,
      @Sortie_Dechet_Numero_Insert int,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   REGLEMENT_DECHET with (nolock)
	   where  NUMERO = @Reglement_Dechet_Numero_Delete) = 'O' begin
      throw 50000, 'Ce réglement déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   if (select Valide
       from   REGLEMENT_DECHET with (nolock)
	   where  NUMERO = @Reglement_Dechet_Numero_Insert) = 'O' begin
      throw 50000, 'Ce réglement déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   REGLEMENT_DECHET with (nolock)
   where  NUMERO = @Reglement_Dechet_Numero_Delete
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   REGLEMENT_DECHET with (nolock)
   where  NUMERO = @Reglement_Dechet_Numero_Insert
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant_Delete <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE-@Montant_Delete
     where  NUMERO = @Reglement_Dechet_Numero_Delete
  end
------------------------------------------------------------------------
   if @Montant_Insert <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE+@Montant_Insert
     where  NUMERO = @Reglement_Dechet_Numero_Insert
  end
------------------------------------------------------------------------
   if @Montant_Delete <> 0 begin
     update SORTIE_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE-@Montant_Delete
     where  NUMERO = @Sortie_Dechet_Numero_Delete
  end
------------------------------------------------------------------------
   if @Montant_Insert <> 0 begin
     update SORTIE_DECHET
     set    MONTANT_REGLE = MONTANT_REGLE+@Montant_Insert
     where  NUMERO = @Sortie_Dechet_Numero_Insert
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[REGLEMENT_DECHET_RESTE_A_VERSER]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[REGLEMENT_DECHET_RESTE_A_VERSER]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select YEAR(DATE_PIECE) as ANNEE,
          MONTH(DATE_PIECE) as MOIS,
          NUMERO,
          DATE_PIECE,
		  CLIENT_CODE,
		  CLIENT_RAISON_SOCIALE,
          MONTANT,
          MONTANT_VERSE,
          (MONTANT-MONTANT_VERSE) as RESTE_A_VERSER
   from   REGLEMENT_DECHET with (nolock) 
   where  MONTANT <> MONTANT_VERSE
   order  by DATE_PIECE, NUMERO
------------------------------------------------------------------------
end

GO
/****** Object:  StoredProcedure [dbo].[Reglement_Dechet_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Reglement_Dechet_Update]
      @Numero_Delete int,
      @Numero_Insert int,
      @Client_Code_Delete T_CODE15,
      @Client_Code_Insert T_CODE15,
      @Date_Piece_Delete T_DATE_TIME,
      @Date_Piece_Insert T_DATE_TIME,
      @Client_Raison_Sociale_Delete T_DESIGNATION,
      @Client_Raison_Sociale_Insert T_DESIGNATION,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT,
      @Montant_Regle_Delete T_MONTANT,
      @Montant_Regle_Insert T_MONTANT,
      @Montant_Verse_Delete T_MONTANT,
      @Montant_Verse_Insert T_MONTANT,
      @Valide_Delete T_OUI_NON,
      @Valide_Insert T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
      if (@Montant_Verse_Delete = @Montant_Verse_Insert) begin
        throw 50000, 'Ce réglement déchet a été validé et ne peut ête modifié', 1
	  end
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Piece_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant_Delete-@Montant_Regle_Delete <> 0 begin
    update CLIENT_DECHET
    set    ACOMPTE=ACOMPTE-(@Montant_Delete-@Montant_Regle_Delete)
    where  CODE = @Client_Code_Delete
  end
------------------------------------------------------------------------
  if @Montant_Insert-@Montant_Regle_Insert <> 0 begin
    update CLIENT_DECHET
    set    ACOMPTE=ACOMPTE+(@Montant_Insert-@Montant_Regle_Insert)
    where  CODE = @Client_Code_Insert
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Delete]
	@Numero T_NUMERO,
	@Client_Code T_CODE15,
	@Client_Raison_Sociale T_DESIGNATION,
	@Date_Piece T_DATE_TIME,
	@Montant T_MONTANT,
	@Montant_Regle T_MONTANT,
	@Valide T_OUI_NON,
	@Controle T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce retour déchet a été validé et ne peut ête supprimé', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET+(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end

GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Insert]
	@Numero T_NUMERO,
	@Client_Code T_CODE15,
	@Client_Raison_Sociale T_DESIGNATION,
	@Date_Piece T_DATE_TIME,
	@Montant T_MONTANT,
	@Montant_Regle T_MONTANT,
	@Valide T_OUI_NON,
	@Controle T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce retour déchet est validé et ne peut ête inséré', 1
	  return
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET-(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Ligne_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Ligne_Delete]
      @Id int,
      @Article_Code T_CODE20,
      @Retour_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   declare @Valide T_OUI_NON = (select Valide 
                                from   RETOUR_DECHET SD with (nolock)
	                            where  NUMERO = @Retour_Dechet_Numero)
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce retour déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   RETOUR_DECHET SD with (nolock)
	                                  where  NUMERO = @Retour_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Quantite*@Prix_Vente <> 0 begin
     update RETOUR_DECHET
     set    MONTANT = MONTANT-@Quantite*@Prix_Vente
     where  NUMERO = @Retour_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Ligne_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Ligne_Insert]
      @Id int,
      @Article_Code T_CODE20,
      @Retour_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   Retour_DECHET SD with (nolock)
	   where  NUMERO = @Retour_Dechet_Numero) = 'O' begin
      throw 50000, 'Ce retour déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   Retour_DECHET SD with (nolock)
	                                  where  NUMERO = @Retour_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update Retour_DECHET_LIGNE
   set    MONTANT = @Quantite*@Prix_Vente
   where  ID = @Id
------------------------------------------------------------------------
   if @Quantite*@Prix_Vente <> 0 begin
     update Retour_DECHET
     set    MONTANT = MONTANT+@Quantite*@Prix_Vente
     where  NUMERO = @Retour_Dechet_Numero
  end
------------------------------------------------------------------------
   if (@Ligne_Numero=0) begin
      update Retour_DECHET_LIGNE
      set    LIGNE_NUMERO=dbo.d_RETOUR_DECHET_LIGNE_LIGNE_NUMERO(@Retour_Dechet_Numero)
	  where  ID = @Id
   end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Ligne_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Ligne_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Article_Code_Delete T_CODE20,
      @Article_Code_Insert T_CODE20,
      @Retour_Dechet_Numero_Delete int,
      @Retour_Dechet_Numero_Insert int,
      @Unite_Delete T_CODE10,
      @Unite_Insert T_CODE10,
      @Ligne_Numero_Delete T_NUMERO,
      @Ligne_Numero_Insert T_NUMERO,
      @Article_Designation_Delete T_DESIGNATION,
      @Article_Designation_Insert T_DESIGNATION,
      @Quantite_Delete T_QUANTITE,
      @Quantite_Insert T_QUANTITE,
      @Prix_Vente_Delete T_MONTANT,
      @Prix_Vente_Insert T_MONTANT,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   RETOUR_DECHET with (nolock)
	   where  NUMERO = @Retour_Dechet_Numero_Delete) = 'O' begin
      throw 50000, 'Ce retour déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   if (select Valide
       from   RETOUR_DECHET with (nolock)
	   where  NUMERO = @Retour_Dechet_Numero_Insert) = 'O' begin
      throw 50000, 'Ce retour déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   RETOUR_DECHET with (nolock)
	where  NUMERO = @Retour_Dechet_Numero_Delete
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   RETOUR_DECHET with (nolock)
   where  NUMERO = @Retour_Dechet_Numero_Insert
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update RETOUR_DECHET_LIGNE
   set    MONTANT = @Quantite_Insert*@Prix_Vente_Insert
   where  ID = @Id_Insert
------------------------------------------------------------------------
   if @Quantite_Insert*@Prix_Vente_Insert <> 0 begin
     update RETOUR_DECHET
     set    MONTANT = MONTANT+@Quantite_Insert*@Prix_Vente_Insert
     where  NUMERO = @Retour_Dechet_Numero_Insert
  end
------------------------------------------------------------------------
   if @Quantite_Delete*@Prix_Vente_Delete <> 0 begin
     update RETOUR_DECHET
     set    MONTANT = MONTANT-@Quantite_Delete*@Prix_Vente_Delete
     where  NUMERO = @Retour_Dechet_Numero_Delete
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Retour_Dechet_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Retour_Dechet_Update]
	@Numero_Delete T_NUMERO,
    @Numero_Insert T_NUMERO,
	@Client_Code_Delete T_CODE15,
    @Client_Code_Insert T_CODE15,
    @Client_Raison_Sociale_Delete T_DESIGNATION,
    @Client_Raison_Sociale_Insert T_DESIGNATION,
    @Date_Piece_Delete T_DATE_TIME,
    @Date_Piece_Insert T_DATE_TIME,
    @Montant_Delete T_MONTANT,
    @Montant_Insert T_MONTANT,
    @Montant_Regle_Delete T_MONTANT,
    @Montant_Regle_Insert T_MONTANT,
	@Valide_Delete T_OUI_NON,
	@Valide_Insert T_OUI_NON,
	@Controle_Delete T_OUI_NON,
	@Controle_Insert T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (@Controle_Delete = @Controle_Insert) begin
      if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
         throw 50000, 'Ce retour déchet a été validé et ne peut ête modifié', 1
      end      
   end
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Piece_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant_Delete-@Montant_Regle_Delete <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET+(@Montant_Delete-@Montant_Regle_Delete)
    where  CODE = @Client_Code_Delete
  end
------------------------------------------------------------------------
  if @Montant_Insert-@Montant_Regle_Insert <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET-(@Montant_Insert-@Montant_Regle_Insert)
    where  CODE = @Client_Code_Insert
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[SORTIE_DECHET_BOUCLAGE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[SORTIE_DECHET_BOUCLAGE]
	@ClientCode T_CODE15,
	@DateDeb T_DATE_TIME,
	@DateFin T_DATE_TIME
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select SDL.SORTIE_DECHET_NUMERO as NUMERO_PIECE,
          SD.DATE_PIECE,
		  SD.DATE_PIECE as DATE_SORTIE,
          SDL.ARTICLE_CODE,
		  SDL.ARTICLE_DESIGNATION,
		  SDL.QUANTITE
   from   SORTIE_DECHET SD with (nolock)
   join   SORTIE_DECHET_LIGNE SDL with (nolock) on SD.NUMERO = SDL.SORTIE_DECHET_NUMERO
   where  SD.CLIENT_CODE = @ClientCode
   and    SD.DATE_PIECE between @DateDeb and @DateFin
   union
   select RDL.RETOUR_DECHET_NUMERO,
          RD.DATE_PIECE,
		  RD.DATE_SORTIE,
          RDL.ARTICLE_CODE,
		  RDL.ARTICLE_DESIGNATION,
		  -RDL.QUANTITE
   from   RETOUR_DECHET RD with (nolock)
   join   RETOUR_DECHET_LIGNE RDL with (nolock) on RD.NUMERO = RDL.RETOUR_DECHET_NUMERO
   where  RD.CLIENT_CODE = @ClientCode
   and    RD.DATE_SORTIE between @DateDeb and @DateFin
   union
   select SDD.SORTIE_DECHET_NUMERO as NUMERO_PIECE,
          SD.DATE_PIECE,
		  SD.DATE_PIECE as DATE_SORTIE,
          SDD.ARTICLE_CODE,
		  SDD.ARTICLE_DESIGNATION,
		  -SDD.POIDS
   from   SORTIE_DECHET SD with (nolock)
   join   SORTIE_DECHET_DETAIL SDD with (nolock) on SD.NUMERO = SDD.SORTIE_DECHET_NUMERO
   where  SD.CLIENT_CODE = @ClientCode
   and    SD.DATE_PIECE between @DateDeb and @DateFin
   order by DATE_PIECE, ARTICLE_CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

alter procedure [dbo].[Sortie_Dechet_Delete]
	@Numero T_NUMERO,
	@Client_Code T_CODE15,
	@Client_Raison_Sociale T_DESIGNATION,
	@Date_Piece T_DATE_TIME,
	@Montant T_MONTANT,
	@Montant_Regle T_MONTANT,
	@Valide T_OUI_NON,
	@Controle T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Cette sortie déchet a été validée et ne peut ête supprimée', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET-(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end

GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Detail_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Detail_Delete]
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Poids T_QUANTITE,
      @Ml T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   declare @Valide T_OUI_NON = (select Valide 
                                from   SORTIE_DECHET SD with (nolock)
	                            where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   SORTIE_DECHET SD with (nolock)
	                                  where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Detail_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Detail_Insert]
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Poids T_QUANTITE,
      @Ml T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   SORTIE_DECHET SD with (nolock)
	                                  where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update SORTIE_DECHET_DETAIL
   set    MONTANT = @Ml*@Prix_Vente
   where  ID = @Id
------------------------------------------------------------------------
   if (@Ligne_Numero=0) begin
      update SORTIE_DECHET_DETAIL
      set    LIGNE_NUMERO=dbo.d_SORTIE_DECHET_DETAIL_LIGNE_NUMERO(@Sortie_Dechet_Numero)
	  where  ID = @Id
   end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[SORTIE_DECHET_DETAIL_MAJ_PRIX_VENTE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[SORTIE_DECHET_DETAIL_MAJ_PRIX_VENTE]
	@SortieDechetNumero T_NUMERO = 1104
AS
begin
  declare @DateSortie T_DATE_TIME,
          @TarifNumero T_NUMERO,
		  @DateDeb T_DATE_TIME,
		  @ArticleCode T_CODE20,
		  @NoLigne T_NUMERO,
		  @Msg varchar(200)
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  select @DateSortie = DATE_PIECE
  from   SORTIE_DECHET with (nolock)
  where  NUMERO = @SortieDechetNumero
------------------------------------------------------------------------
  if @DateSortie is null begin
     raiserror('Erreur d''acquisition de la date de sortie déchets !', 16,-1)
	 return
  end
------------------------------------------------------------------------
  select @DateDeb=MAX(DATE_DEB) 
  from   gc.prod.TARIF T with (nolock)
  where  @DateSortie >= T.DATE_DEB
  and    @DateSortie <= T.DATE_FIN
------------------------------------------------------------------------
  declare @temp_SDDMPV table (
    LIGNE_NUMERO T_NUMERO,
	ARTICLE_CODE T_CODE20,
    ARTICLE_CODE_X3 T_CODE20,
	UNITE_STK T_CODE10,
	POIDS numeric(10, 0),
	KG_KM numeric(14, 3),
	ML numeric(10, 0),
    PRIX_VENTE numeric(12, 2)
  ) 
------------------------------------------------------------------------
  insert into @temp_SDDMPV (LIGNE_NUMERO, ARTICLE_CODE, ARTICLE_CODE_X3, UNITE_STK, POIDS)
  select LIGNE_NUMERO,
         dbo.d_ART_PRD_CODE(ARTICLE_CODE),
         ARTICLE_CODE,
         A.UNITE_STK,
		 POIDS
  from SORTIE_DECHET_DETAIL SDD with (nolock)
  join dbo.ARTICLE A with (nolock) on SDD.ARTICLE_CODE = A.CODE collate French_Ci_As
  where SORTIE_DECHET_NUMERO = @SortieDechetNumero
------------------------------------------------------------------------
   declare Curseur_SDDMPV cursor for
   select LIGNE_NUMERO,
          ARTICLE_CODE
   from   @temp_SDDMPV T

   open Curseur_SDDMPV
   fetch next from Curseur_SDDMPV into @NoLigne, @ArticleCode
   while @@FETCH_STATUS <> -1 begin
	  
	  select @TarifNumero = MAX(T.NO_TARIF)
	  from   gc.prod.TARIF T with (nolock)
	         join gc.prod.L_TARIF LT with (nolock) on T.NO_TARIF = LT.NO_TARIF
	  where  T.DATE_DEB <= @DateSortie
	  and    T.DATE_FIN >= @DateSortie
	  and    LT.CODE_ART = @ArticleCode
	
	  if @TarifNumero is null begin
		 set @Msg = 'Erreur d''acquisition du numéro de tarif pour '+@ArticleCode+' !'
		 raiserror(@Msg, 16,-1)
		 return
	  end

	  update T
	  set    KG_KM = ROUND(LT.KG_KM / 1.03, 0) -- Gamme nette
	  from   @temp_SDDMPV T,
			 gc.prod.L_TARIF LT with (nolock)
	  where  T.LIGNE_NUMERO = @NoLigne
	  and    T.ARTICLE_CODE = @ArticleCode
	  and    LT.NO_TARIF = @TarifNumero
	  and    LT.CODE_ART = T.ARTICLE_CODE	  
	  
	  fetch next from Curseur_SDDMPV into  @NoLigne, @ArticleCode
   end
   close Curseur_SDDMPV
   deallocate Curseur_SDDMPV
------------------------------------------------------------------------
  update T
  set    ML = POIDS * 1000 / KG_KM * 0.9 -- 10% de marge d'erreur octroyée
  from   @temp_SDDMPV T
------------------------------------------------------------------------
  select @ArticleCode=MIN(ARTICLE_CODE)
  from @temp_SDDMPV
  where KG_KM is null
  or ML is null
------------------------------------------------------------------------
  if @ArticleCode is not null begin
     raiserror('Erreur de calcul pour l''article %s !', 16,-1, @ArticleCode)
	 return
  end
------------------------------------------------------------------------
  update T
  set    PRIX_VENTE = LT.PUA_TAR
  from   @temp_SDDMPV T,
         gc.prod.L_TARIF LT with (nolock)
  where  LT.NO_TARIF = @TarifNumero
  and    LT.CODE_ART = T.ARTICLE_CODE
  and    T.UNITE_STK = 'MT'
------------------------------------------------------------------------
  -- select * from @temp_SDDMPV
------------------------------------------------------------------------
  update SDD
  set   ML = T.ML,
        PRIX_VENTE = T.PRIX_VENTE 
  from  @temp_SDDMPV T,
        SORTIE_DECHET_DETAIL SDD with (nolock)
  where SDD.SORTIE_DECHET_NUMERO = @SortieDechetNumero
  and   SDD.LIGNE_NUMERO = T.LIGNE_NUMERO
------------------------------------------------------------------------
  select SDD.SORTIE_DECHET_NUMERO,
         SDD.LIGNE_NUMERO,
         T.ARTICLE_CODE,
 		 SDD.ARTICLE_DESIGNATION,
		 SDD.POIDS,
		 T.KG_KM,
		 SDD.ML,
		 SDD.PRIX_VENTE,
		 Round(SDD.ML*SDD.PRIX_VENTE, 2) as MONTANT
  from  @temp_SDDMPV T,
        SORTIE_DECHET_DETAIL SDD with (nolock)
  where SDD.SORTIE_DECHET_NUMERO = @SortieDechetNumero
  and   SDD.LIGNE_NUMERO = T.LIGNE_NUMERO
  order by SDD.LIGNE_NUMERO
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Detail_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Detail_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Article_Code_Delete T_CODE20,
      @Article_Code_Insert T_CODE20,
      @Sortie_Dechet_Numero_Delete int,
      @Sortie_Dechet_Numero_Insert int,
      @Ligne_Numero_Delete T_NUMERO,
      @Ligne_Numero_Insert T_NUMERO,
      @Article_Designation_Delete T_DESIGNATION,
      @Article_Designation_Insert T_DESIGNATION,
      @Poids_Delete T_QUANTITE,
      @Poids_Insert T_QUANTITE,
      @Ml_Delete T_QUANTITE,
      @Ml_Insert T_QUANTITE,
      @Prix_Vente_Delete T_MONTANT,
      @Prix_Vente_Insert T_MONTANT,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero_Delete) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end     
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero_Insert) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end     
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   SORTIE_DECHET with (nolock)
	where  NUMERO = @Sortie_Dechet_Numero_Delete
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   SORTIE_DECHET with (nolock)
   where  NUMERO = @Sortie_Dechet_Numero_Insert
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update SORTIE_DECHET_DETAIL
   set    MONTANT = @Ml_Insert*@Prix_Vente_Insert
   where  ID = @Id_Insert
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

alter procedure [dbo].[Sortie_Dechet_Insert]
	@Numero T_NUMERO,
	@Client_Code T_CODE15,
	@Client_Raison_Sociale T_DESIGNATION,
	@Date_Piece T_DATE_TIME,
	@Montant T_MONTANT,
	@Montant_Regle T_MONTANT,
	@Valide T_OUI_NON,
	@Controle T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête insérée', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET+(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Ligne_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Ligne_Delete]
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   declare @Valide T_OUI_NON = (select Valide 
                                from   SORTIE_DECHET with (nolock)
	                            where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   SORTIE_DECHET with (nolock)
	                                  where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Quantite*@Prix_Vente <> 0 begin
     update SORTIE_DECHET
     set    MONTANT = MONTANT-@Quantite*@Prix_Vente
     where  NUMERO = @Sortie_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Ligne_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Ligne_Insert]
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   SORTIE_DECHET with (nolock)
	                                  where  NUMERO = @Sortie_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update SORTIE_DECHET_LIGNE
   set    MONTANT = @Quantite*@Prix_Vente
   where  ID = @Id
   and    MONTANT <> @Quantite*@Prix_Vente
------------------------------------------------------------------------
   if @Quantite*@Prix_Vente <> 0 begin
     update SORTIE_DECHET
     set    MONTANT = MONTANT+@Quantite*@Prix_Vente
     where  NUMERO = @Sortie_Dechet_Numero
  end
------------------------------------------------------------------------
   if (@Ligne_Numero=0) begin
      update SORTIE_DECHET_LIGNE
      set    LIGNE_NUMERO=dbo.d_SORTIE_DECHET_LIGNE_LIGNE_NUMERO(@Sortie_Dechet_Numero)
	  where  ID = @Id
   end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Ligne_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Ligne_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Article_Code_Delete T_CODE20,
      @Article_Code_Insert T_CODE20,
      @Sortie_Dechet_Numero_Delete int,
      @Sortie_Dechet_Numero_Insert int,
      @Unite_Delete T_CODE10,
      @Unite_Insert T_CODE10,
      @Ligne_Numero_Delete T_NUMERO,
      @Ligne_Numero_Insert T_NUMERO,
      @Article_Designation_Delete T_DESIGNATION,
      @Article_Designation_Insert T_DESIGNATION,
      @Quantite_Delete T_QUANTITE,
      @Quantite_Insert T_QUANTITE,
      @Prix_Vente_Delete T_MONTANT,
      @Prix_Vente_Insert T_MONTANT,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero_Delete) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end     
------------------------------------------------------------------------
   if (select Valide
       from   SORTIE_DECHET with (nolock)
	   where  NUMERO = @Sortie_Dechet_Numero_Insert) = 'O' begin
      throw 50000, 'Cette sortie déchet est validée et ne peut ête modifiée', 1
   end     
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   SORTIE_DECHET with (nolock)
	where  NUMERO = @Sortie_Dechet_Numero_Delete
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   SORTIE_DECHET with (nolock)
   where  NUMERO = @Sortie_Dechet_Numero_Insert
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   update SORTIE_DECHET_LIGNE
   set    MONTANT = @Quantite_Insert*@Prix_Vente_Insert
   where  ID = @Id_Insert
   and    MONTANT <> @Quantite_Insert*@Prix_Vente_Insert
------------------------------------------------------------------------
  if @Quantite_Insert*@Prix_Vente_Insert <> 0 begin
     update SORTIE_DECHET
     set    MONTANT = MONTANT+@Quantite_Insert*@Prix_Vente_Insert
     where  NUMERO = @Sortie_Dechet_Numero_Insert
  end
------------------------------------------------------------------------
  if @Quantite_Delete*@Prix_Vente_Delete <> 0 begin
     update SORTIE_DECHET
     set    MONTANT = MONTANT-@Quantite_Delete*@Prix_Vente_Delete
     where  NUMERO = @Sortie_Dechet_Numero_Delete
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[SORTIE_DECHET_RESTE_A_PAYER]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[SORTIE_DECHET_RESTE_A_PAYER]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select YEAR(DATE_PIECE) as ANNEE,
          MONTH(DATE_PIECE) as MOIS,
          NUMERO,
          DATE_PIECE,
		  CLIENT_CODE,
		  CLIENT_RAISON_SOCIALE,
          MONTANT,
          MONTANT_REGLE,
          (MONTANT-MONTANT_REGLE) as RESTE_A_REGLER
   from   SORTIE_DECHET
   with   (nolock) 
   where  MONTANT <> MONTANT_REGLE
   order  by DATE_PIECE, NUMERO
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Sortie_Dechet_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Sortie_Dechet_Update]
	@Numero_Delete T_NUMERO,
    @Numero_Insert T_NUMERO,
	@Client_Code_Delete T_CODE15,
    @Client_Code_Insert T_CODE15,
    @Client_Raison_Sociale_Delete T_DESIGNATION,
    @Client_Raison_Sociale_Insert T_DESIGNATION,
    @Date_Piece_Delete T_DATE_TIME,
    @Date_Piece_Insert T_DATE_TIME,
    @Montant_Delete T_MONTANT,
    @Montant_Insert T_MONTANT,
    @Montant_Regle_Delete T_MONTANT,
    @Montant_Regle_Insert T_MONTANT,
	@Valide_Delete T_OUI_NON,
	@Valide_Insert T_OUI_NON,
	@Controle_Delete T_OUI_NON,
	@Controle_Insert T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (@Controle_Delete = @Controle_Insert) begin
      if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
	     if (@Montant_Regle_Delete = @Montant_Regle_Insert) begin
            throw 50000, 'Cette sortie déchet a été validée et ne peut ête modifiée', 1
         end      
	  end
   end
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Piece_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
  if @Montant_Delete-@Montant_Regle_Delete <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET-(@Montant_Delete-@Montant_Regle_Delete)
    where  CODE = @Client_Code_Delete
  end
------------------------------------------------------------------------
  if @Montant_Insert-@Montant_Regle_Insert <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET+(@Montant_Insert-@Montant_Regle_Insert)
    where  CODE = @Client_Code_Insert
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[STAT_SORTIE_DECHET_ARTICLE_UN_DETAIL]
   @ArticleCode T_CODE20,
   @DateDeb T_DATE_TIME,
   @DateFin T_DATE_TIME
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select * from
	  (select 'SORTIE' as TYPE_PCE,
			  SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  SDL.MONTANT
	   from   SORTIE_DECHET SD with (nolock) 
	   join   SORTIE_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.SORTIE_DECHET_NUMERO
	   where  SDL.ARTICLE_CODE = @ArticleCode
	   and    SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin
	   union
	   select 'RETOUR' as TYPE_PCE,
			  SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  -SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  -SDL.MONTANT
	   from   RETOUR_DECHET SD with (nolock) 
	   join   RETOUR_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.RETOUR_DECHET_NUMERO
	   where  SDL.ARTICLE_CODE = @ArticleCode
	   and    SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin) X
	order by DATE_PIECE,
	         TYPE_PCE,
			 ARTICLE_CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[STAT_SORTIE_DECHET_CLIENT_UN_DETAIL]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[STAT_SORTIE_DECHET_CLIENT_UN_DETAIL]
   @ClientCode T_CODE15,
   @DateDeb T_DATE_TIME,
   @DateFin T_DATE_TIME
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select * from (
	   select 'SORTIE' as TYPE_PCE,
	          SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  SDL.MONTANT
	   from   SORTIE_DECHET SD with (nolock) 
	   join   SORTIE_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.SORTIE_DECHET_NUMERO
	   where  SD.CLIENT_CODE = @ClientCode
	   and    SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin
	   union
	   select 'RETOUR' as TYPE_PCE,
	          SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  -SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  -SDL.MONTANT
	   from   RETOUR_DECHET SD with (nolock) 
	   join   RETOUR_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.RETOUR_DECHET_NUMERO
	   where  SD.CLIENT_CODE = @ClientCode
	   and    SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin) X
   order by DATE_PIECE,
            TYPE_PCE,
			ARTICLE_CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[STAT_SORTIE_DECHET_TOUS_DETAIL]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[STAT_SORTIE_DECHET_TOUS_DETAIL]
   @DateDeb T_DATE_TIME = '01/10/2023',
   @DateFin T_DATE_TIME = '31/12/2023 23:59:59'
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select * from
	  (select 'SORTIE' as TYPE_PCE,
	          SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  SDL.MONTANT
	   from   SORTIE_DECHET SD with (nolock) 
	   join   SORTIE_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.SORTIE_DECHET_NUMERO
	   where  SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin
	   union
	   select 'RETOUR' as TYPE_PCE,
	          SD.NUMERO as NUMERO,
			  SD.DATE_PIECE,
			  SD.CLIENT_CODE,
			  SD.CLIENT_RAISON_SOCIALE,
			  SDL.ARTICLE_CODE,
			  SDL.ARTICLE_DESIGNATION,
			  -SDL.QUANTITE,
			  SDL.UNITE,
			  SDL.PRIX_VENTE,
			  -SDL.MONTANT
	   from   RETOUR_DECHET SD with (nolock) 
	   join   RETOUR_DECHET_LIGNE SDL with (nolock) 
	   on     SD.NUMERO = SDL.RETOUR_DECHET_NUMERO
	   where  SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin) X
   order by DATE_PIECE,
            NUMERO,
            ARTICLE_CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[STAT_SORTIE_DECHET_TOUS_RESUME]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[STAT_SORTIE_DECHET_TOUS_RESUME]
   @DateDeb T_DATE_TIME = '01/10/2023',
   @DateFin T_DATE_TIME = '31/12/2023 23:59:59'
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   select * from (
	   select 'SORTIE' as TYPE_PCE,
	          SDL.ARTICLE_CODE,
			  AD.DESIGNATION,
			  SDL.UNITE,
			  sum(SDL.QUANTITE) as QUANTITE,
			  sum(SDL.MONTANT) as MONTANT
	   from   SORTIE_DECHET SD with (nolock) 
	   join   SORTIE_DECHET_LIGNE SDL with (nolock)
	   on     SD.NUMERO = SDL.SORTIE_DECHET_NUMERO
	   join   dbo.ARTICLE AD with (nolock)
	   on     SDL.ARTICLE_CODE = AD.CODE collate French_CI_AS
	   where  SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin
	   group by ARTICLE_CODE,
		        DESIGNATION,
                UNITE
	   union
	   select 'RETOUR' as TYPE_PCE,
	          SDL.ARTICLE_CODE,
			  AD.DESIGNATION,
			  SDL.UNITE,
			  -sum(SDL.QUANTITE) as QUANTITE,
			  -sum(SDL.MONTANT) as MONTANT
	   from   RETOUR_DECHET SD with (nolock) 
	   join   RETOUR_DECHET_LIGNE SDL with (nolock)
	   on     SD.NUMERO = SDL.RETOUR_DECHET_NUMERO
	   join   dbo.ARTICLE AD with (nolock)
	   on     SDL.ARTICLE_CODE = AD.CODE collate French_CI_AS
	   where  SD.DATE_PIECE >= @DateDeb
	   and    SD.DATE_PIECE <= @DateFin
	   group by ARTICLE_CODE,
		        DESIGNATION,
                UNITE
	   ) X
   order by ARTICLE_CODE,
		    DESIGNATION,
            UNITE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_CLIENT_DECHET_ACOMPTE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_CLIENT_DECHET_ACOMPTE]
	@MAJ T_OUI_NON = 'N'
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVCDA table (
    CODE T_CODE15,
    ACOMPTE numeric(12, 2),
    ACOMPTE_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVCDA
   select CD.CODE,
          CD.ACOMPTE,
          (select SUM(RD.MONTANT-RD.MONTANT_REGLE)
           from   REGLEMENT_DECHET RD with (nolock)
           where  RD.CLIENT_CODE = CD.CODE
           and    RD.MONTANT <> RD.MONTANT_REGLE) as ACOMPTE_CALC
   from   CLIENT_DECHET CD with (nolock)
------------------------------------------------------------------------
   update @tempVCDA
   set    ACOMPTE=0
   where  ACOMPTE is null
------------------------------------------------------------------------
   update @tempVCDA
   set    ACOMPTE_CALC=0
   where  ACOMPTE_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update CLIENT_DECHET
      set    ACOMPTE = T.ACOMPTE_CALC
      from   @tempVCDA T
      where  CLIENT_DECHET.CODE = T.CODE
      and    T.ACOMPTE <> T.ACOMPTE_CALC
   end  
------------------------------------------------------------------------
   select *
   from   @tempVCDA
   where  ACOMPTE <> ACOMPTE_CALC
   order by CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_CLIENT_DECHET_SOLDE_DECHET]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_CLIENT_DECHET_SOLDE_DECHET]
	@MAJ T_OUI_NON = 'N'
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVCDSD table (
    CODE T_CODE15,
    SOLDE_DECHET numeric(12, 2),
    SOLDE_DECHET_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVCDSD
   select CD.CODE,
          CD.SOLDE_DECHET,
          (select SUM(SD.MONTANT-SD.MONTANT_REGLE)
           from   SORTIE_DECHET SD with (nolock)
           where  SD.CLIENT_CODE = CD.CODE
           and    SD.MONTANT <> SD.MONTANT_REGLE) as SOLDE_DECHET_CALC
   from   CLIENT_DECHET CD with (nolock)
------------------------------------------------------------------------
   update @tempVCDSD
   set    SOLDE_DECHET=0
   where  SOLDE_DECHET is null
------------------------------------------------------------------------
   update @tempVCDSD
   set    SOLDE_DECHET_CALC=0
   where  SOLDE_DECHET_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update CLIENT_DECHET
      set    SOLDE_DECHET = T.SOLDE_DECHET_CALC
      from   @tempVCDSD T
      where  CLIENT_DECHET.CODE = T.CODE
      and    T.SOLDE_DECHET <> T.SOLDE_DECHET_CALC
   end  
------------------------------------------------------------------------
   select *
   from   @tempVCDSD
   where  SOLDE_DECHET <> SOLDE_DECHET_CALC
   order by CODE
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_REGLEMENT_DECHET_MONTANT_REGLE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_REGLEMENT_DECHET_MONTANT_REGLE]
   @MAJ T_OUI_NON = 'N'
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVRDMR table (
    NUMERO int,
    DATE_PIECE T_DATE_TIME,
    MONTANT numeric(12, 2),
    MONTANT_REGLE numeric(12, 2),
    MONTANT_REGLE_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVRDMR
   SELECT RD.NUMERO,
          RD.DATE_PIECE,
          RD.MONTANT,
          RD.MONTANT_REGLE,
          (SELECT SUM(RDL.MONTANT)
           FROM   REGLEMENT_DECHET_LIGNE RDL with (nolock)
           WHERE  RD.NUMERO = RDL.REGLEMENT_DECHET_NUMERO) AS MONTANT_REGLE_CALC
   from   REGLEMENT_DECHET RD with (nolock)
------------------------------------------------------------------------
   update @tempVRDMR
   set    MONTANT_REGLE = 0
   where  MONTANT_REGLE is null
------------------------------------------------------------------------
   update @tempVRDMR
   set    MONTANT_REGLE_CALC = 0
   where  MONTANT_REGLE_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update REGLEMENT_DECHET
      set    MONTANT_REGLE = T.MONTANT_REGLE_CALC
      from   @tempVRDMR T
      where  REGLEMENT_DECHET.NUMERO = T.NUMERO
      and    T.MONTANT_REGLE <> T.MONTANT_REGLE_CALC
   end
------------------------------------------------------------------------
   select *
   FROM   @tempVRDMR
   WHERE  MONTANT_REGLE <> MONTANT_REGLE_CALC
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_REGLEMENT_DECHET_MONTANT_VERSE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_REGLEMENT_DECHET_MONTANT_VERSE] 
   @MAJ T_OUI_NON = 'N'
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVRDMV table (
    NUMERO int,
    DATE_PIECE T_DATE_TIME,
    MONTANT numeric(12, 2),
    MONTANT_REGLE numeric(12, 2),
    MONTANT_VERSE numeric(12, 2),
    MONTANT_VERSE_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVRDMV
   SELECT RD.NUMERO,
          RD.DATE_PIECE,
          RD.MONTANT,
		  RD.MONTANT_REGLE,
          RD.MONTANT_VERSE,
          (SELECT SUM(VDL.MONTANT)
           FROM   VERSEMENT_DECHET_LIGNE VDL with (nolock)
           WHERE  RD.NUMERO = VDL.REGLEMENT_DECHET_NUMERO) AS MONTANT_VERSE_CALC
   from   REGLEMENT_DECHET RD with (nolock)
------------------------------------------------------------------------
   update @tempVRDMV
   set    MONTANT_VERSE = 0
   where  MONTANT_VERSE is null
------------------------------------------------------------------------
   update @tempVRDMV
   set    MONTANT_VERSE_CALC = 0
   where  MONTANT_VERSE_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update REGLEMENT_DECHET
      set    MONTANT_VERSE = T.MONTANT_VERSE_CALC
      from   @tempVRDMV T
      where  REGLEMENT_DECHET.NUMERO = T.NUMERO
      and    T.MONTANT_VERSE <> T.MONTANT_VERSE_CALC
   end
------------------------------------------------------------------------
   select *
   FROM   @tempVRDMV
   WHERE  MONTANT_VERSE <> MONTANT_VERSE_CALC
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_REGLEMENT_DECHET_SANS_FILS]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_REGLEMENT_DECHET_SANS_FILS]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   SELECT RD.NUMERO,
          RD.DATE_PIECE
   FROM   REGLEMENT_DECHET RD with (nolock)
   WHERE  not exists(select *
                     from   REGLEMENT_DECHET_LIGNE RDL with (nolock)
                     where  RDL.REGLEMENT_DECHET_NUMERO = RD.NUMERO)
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_RETOUR_DECHET_LIGNE_MONTANT]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_RETOUR_DECHET_LIGNE_MONTANT]
   @MAJ T_OUI_NON = 'N' 
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVRDLM table (
    ID int,
    RETOUR_DECHET_NUMERO int,
    LIGNE_NUMERO T_NUMERO,
    ARTICLE_CODE T_CODE20,
    UNITE T_CODE10,
    QUANTITE numeric(10),
    PRIX_VENTE numeric(12, 2),
    MONTANT numeric(12, 2),
	MONTANT_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVRDLM
   SELECT ID,
          RETOUR_DECHET_NUMERO,
          LIGNE_NUMERO,
          ARTICLE_CODE,
		  UNITE,
          QUANTITE,
          PRIX_VENTE, 
          MONTANT, 
          PRIX_VENTE*QUANTITE AS MONTANT_CALC
   FROM   RETOUR_DECHET_LIGNE with (nolock)
------------------------------------------------------------------------
   update @tempVRDLM
   set    MONTANT=0
   where  MONTANT is null
------------------------------------------------------------------------
   update @tempVRDLM
   set    MONTANT_CALC=0
   where  MONTANT_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update RETOUR_DECHET_LIGNE
      set    MONTANT = T.MONTANT_CALC
      from   @tempVRDLM T
      where  RETOUR_DECHET_LIGNE.RETOUR_DECHET_NUMERO = T.RETOUR_DECHET_NUMERO
      and    RETOUR_DECHET_LIGNE.LIGNE_NUMERO = T.LIGNE_NUMERO
      and    T.MONTANT <> T.MONTANT_CALC
   end
------------------------------------------------------------------------
   select *
   from   @tempVRDLM
   where  MONTANT <> MONTANT_CALC
   order by RETOUR_DECHET_NUMERO, LIGNE_NUMERO
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_RETOUR_DECHET_MONTANT]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_RETOUR_DECHET_MONTANT]
   @MAJ T_OUI_NON = 'N'
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVRDM table (
    NUMERO T_NUMERO,
	MONTANT numeric(12, 2),
	MONTANT_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVRDM
   SELECT RETOUR_DECHET.NUMERO,
          RETOUR_DECHET.MONTANT,
         (SELECT SUM(QUANTITE * PRIX_VENTE)
          FROM   RETOUR_DECHET_LIGNE
          with  (nolock)
          WHERE  RETOUR_DECHET.NUMERO = RETOUR_DECHET_LIGNE.RETOUR_DECHET_NUMERO) AS MONTANT_CALC
   from   RETOUR_DECHET
   with  (nolock)
------------------------------------------------------------------------
   update @tempVRDM
   set    MONTANT = 0
   where  MONTANT is null
------------------------------------------------------------------------
   update @tempVRDM
   set    MONTANT_CALC = 0
   where  MONTANT_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update RETOUR_DECHET
      set    MONTANT = T.MONTANT_CALC
      from   @tempVRDM T
      where  RETOUR_DECHET.NUMERO = T.NUMERO
      and    T.MONTANT <> T.MONTANT_CALC
   end
------------------------------------------------------------------------
   select *
   FROM   @tempVRDM
   WHERE  MONTANT <> MONTANT_CALC
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_RETOUR_DECHET_SANS_FILS]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_RETOUR_DECHET_SANS_FILS]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   SELECT RD.NUMERO,
          RD.DATE_PIECE
   FROM   RETOUR_DECHET RD with (nolock) 
   WHERE  not exists(select *
                     from   RETOUR_DECHET_LIGNE RDL with ( nolock) 
                     where  RDL.RETOUR_DECHET_NUMERO = RD.NUMERO)
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_SORTIE_DECHET_LIGNE_MONTANT]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_SORTIE_DECHET_LIGNE_MONTANT]
   @MAJ T_OUI_NON = 'N' 
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVSDLM table (
    ID int,
    SORTIE_DECHET_NUMERO int,
    LIGNE_NUMERO T_NUMERO,
    ARTICLE_CODE T_CODE20,
    UNITE T_CODE10,
    QUANTITE numeric(10),
    PRIX_VENTE numeric(12, 2),
    MONTANT numeric(12, 2),
	MONTANT_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVSDLM
   SELECT ID,
          SORTIE_DECHET_NUMERO,
          LIGNE_NUMERO,
          ARTICLE_CODE,
		  UNITE,
          QUANTITE,
          PRIX_VENTE, 
          MONTANT, 
          PRIX_VENTE*QUANTITE AS MONTANT_CALC
   FROM   SORTIE_DECHET_LIGNE
   with   (nolock)
--------------------------------------------------------------------------
   update @tempVSDLM
   set    MONTANT=0
   where  MONTANT is null
--------------------------------------------------------------------------
   update @tempVSDLM
   set    MONTANT_CALC=0
   where  MONTANT_CALC is null
--------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update SORTIE_DECHET_LIGNE
      set    MONTANT = T.MONTANT_CALC
      from   @tempVSDLM T
      where  SORTIE_DECHET_LIGNE.SORTIE_DECHET_NUMERO = T.SORTIE_DECHET_NUMERO
      and    SORTIE_DECHET_LIGNE.LIGNE_NUMERO = T.LIGNE_NUMERO
      and    T.MONTANT <> T.MONTANT_CALC
   end
--------------------------------------------------------------------------
   select *
   from   @tempVSDLM
   where  MONTANT <> MONTANT_CALC
   order by SORTIE_DECHET_NUMERO, LIGNE_NUMERO
--------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_SORTIE_DECHET_MONTANT]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_SORTIE_DECHET_MONTANT]
   @MAJ T_OUI_NON = 'N'
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVSDM table (
    NUMERO int,
    DATE_PIECE T_DATE_TIME,
    MONTANT numeric(12, 2),
    MONTANT_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVSDM
   SELECT SORTIE_DECHET.NUMERO,
          SORTIE_DECHET.DATE_PIECE,
          SORTIE_DECHET.MONTANT,
         (SELECT SUM(QUANTITE * PRIX_VENTE)
          FROM   SORTIE_DECHET_LIGNE with (nolock)
          WHERE  SORTIE_DECHET.NUMERO = SORTIE_DECHET_LIGNE.SORTIE_DECHET_NUMERO) AS MONTANT_CALC
   from   SORTIE_DECHET with (nolock)
------------------------------------------------------------------------
   update @tempVSDM
   set    MONTANT = 0
   where  MONTANT is null
------------------------------------------------------------------------
   update @tempVSDM
   set    MONTANT_CALC = 0
   where  MONTANT_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update SORTIE_DECHET
      set    MONTANT = T.MONTANT_CALC
      from   @tempVSDM T
      where  SORTIE_DECHET.NUMERO = T.NUMERO
      and    T.MONTANT <> T.MONTANT_CALC
   end
------------------------------------------------------------------------
   select *
   FROM   @tempVSDM
   WHERE  MONTANT <> MONTANT_CALC
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_SORTIE_DECHET_MONTANT_REGLE]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_SORTIE_DECHET_MONTANT_REGLE]
   @MAJ T_OUI_NON = 'N'
AS
Begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
  declare @tempVSDMR table (
    NUMERO int,
    DATE_PIECE T_DATE_TIME,
    MONTANT numeric(12, 2),
    MONTANT_REGLE numeric(12, 2),
    MONTANT_REGLE_CALC numeric(12, 2)
  ) 
------------------------------------------------------------------------
   insert into @tempVSDMR
   SELECT SD.NUMERO,
	      SD.DATE_PIECE,
          SD.MONTANT,
          SD.MONTANT_REGLE,
          (SELECT SUM(RGL.MONTANT)
           FROM   REGLEMENT_DECHET_LIGNE RGL with (nolock)
           WHERE  SD.NUMERO = RGL.SORTIE_DECHET_NUMERO) AS MONTANT_REGLE_CALC
   from   SORTIE_DECHET SD with (nolock)
------------------------------------------------------------------------
   update @tempVSDMR
   set    MONTANT_REGLE = 0
   where  MONTANT_REGLE is null
------------------------------------------------------------------------
   update @tempVSDMR
   set    MONTANT_REGLE_CALC = 0
   where  MONTANT_REGLE_CALC is null
------------------------------------------------------------------------
   if @MAJ = 'O' begin
      update SORTIE_DECHET
      set    MONTANT_REGLE = T.MONTANT_REGLE_CALC
      from   @tempVSDMR T
      where  SORTIE_DECHET.NUMERO = T.NUMERO
      and    T.MONTANT_REGLE <> T.MONTANT_REGLE_CALC
   end
------------------------------------------------------------------------
   select *
   FROM   @tempVSDMR
   WHERE  MONTANT_REGLE <> MONTANT_REGLE_CALC
------------------------------------------------------------------------
End
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_SORTIE_DECHET_SANS_FILS]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_SORTIE_DECHET_SANS_FILS]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   SELECT SD.NUMERO,
          SD.DATE_PIECE
   FROM   SORTIE_DECHET SD with (nolock)
   WHERE  not exists(select *
                     from   SORTIE_DECHET_LIGNE SDL with (nolock)
                     where  SDL.SORTIE_DECHET_NUMERO = SD.NUMERO)
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[VERIFIER_VERSEMENT_DECHET_SANS_FILS]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[VERIFIER_VERSEMENT_DECHET_SANS_FILS]
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   SELECT VD.NUMERO,
          VD.DATE_PIECE
   FROM   VERSEMENT_DECHET VD with (nolock)
   WHERE  not exists(select *
                     from   VERSEMENT_DECHET_LIGNE VDL with (nolock) 
                     where  VDL.VERSEMENT_DECHET_NUMERO = VD.NUMERO)
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Delete]
      @Numero int,
      @Date_Piece T_DATE_TIME,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
	  throw 50000, 'Ce versement déchet a été validé et ne peut ête supprimé', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Insert]
      @Numero int,
      @Date_Piece T_DATE_TIME,
      @Valide T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce versement déchet est validé et ne peut ête insérée', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Ligne_Delete]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Ligne_Delete]
      @Id int,
      @Reglement_Dechet_Numero int,
      @Versement_Dechet_Numero int,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   declare @Valide T_OUI_NON = (select VALIDE 
                                from   VERSEMENT_DECHET with (nolock)
	                            where  NUMERO = @Versement_Dechet_Numero)
------------------------------------------------------------------------
   if @Valide = 'O' begin
      throw 50000, 'Ce versement déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   VERSEMENT_DECHET with (nolock)
	                                  where  NUMERO = @Versement_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_VERSE = MONTANT_VERSE-@Montant
     where  NUMERO = @Reglement_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Ligne_Insert]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Ligne_Insert]
      @Id int,
      @Reglement_Dechet_Numero int,
      @Versement_Dechet_Numero int,
      @Montant T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select VALIDE
       from   VERSEMENT_DECHET with (nolock)
	   where  NUMERO = @Versement_Dechet_Numero) = 'O' begin
      throw 50000, 'Ce versement déchet est validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME = (select DATE_PIECE 
                                      from   VERSEMENT_DECHET with (nolock)
	                                  where  NUMERO = @Versement_Dechet_Numero)
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_VERSE = MONTANT_VERSE+@Montant
     where  NUMERO = @Reglement_Dechet_Numero
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Ligne_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Ligne_Update]
      @Id_Delete int,
      @Id_Insert int,
      @Reglement_Dechet_Numero_Delete int,
      @Reglement_Dechet_Numero_Insert int,
      @Versement_Dechet_Numero_Delete int,
      @Versement_Dechet_Numero_Insert int,
      @Montant_Delete T_MONTANT,
      @Montant_Insert T_MONTANT
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (select VALIDE
       from   VERSEMENT_DECHET with (nolock)
	   where  NUMERO = @Versement_Dechet_Numero_Delete) = 'O' begin
      throw 50000, 'Ce versement déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   if (select VALIDE
       from   VERSEMENT_DECHET with (nolock)
	   where  NUMERO = @Versement_Dechet_Numero_Insert) = 'O' begin
      throw 50000, 'Ce versement déchet est validé et ne peut ête modifié', 1
   end     
------------------------------------------------------------------------
   declare @Date_Piece T_DATE_TIME
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   VERSEMENT_DECHET with (nolock)
   where  NUMERO = @Versement_Dechet_Numero_Delete
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   select @Date_Piece = DATE_PIECE 
   from   VERSEMENT_DECHET with (nolock)
   where  NUMERO = @Versement_Dechet_Numero_Insert
------------------------------------------------------------------------
   if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
      throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
   end
------------------------------------------------------------------------
   if @Montant_Delete <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_VERSE = MONTANT_VERSE-@Montant_Delete
     where  NUMERO = @Reglement_Dechet_Numero_Delete
  end
------------------------------------------------------------------------
   if @Montant_Insert <> 0 begin
     update REGLEMENT_DECHET
     set    MONTANT_VERSE = MONTANT_VERSE+@Montant_Insert
     where  NUMERO = @Reglement_Dechet_Numero_Insert
  end
------------------------------------------------------------------------
end
GO
/****** Object:  StoredProcedure [dbo].[Versement_Dechet_Update]    Script Date: 08/12/2026 11:40:30 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
alter procedure [dbo].[Versement_Dechet_Update]
      @Numero_Delete int,
      @Numero_Insert int,
      @Date_Piece_Delete T_DATE_TIME,
      @Date_Piece_Insert T_DATE_TIME,
      @Valide_Delete T_OUI_NON,
      @Valide_Insert T_OUI_NON
AS
begin
------------------------------------------------------------------------
  set nocount on;
------------------------------------------------------------------------
   if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
     throw 50000, 'Ce versement déchet a été validé et ne peut ête modifié', 1
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Piece_Insert))='N' begin
    throw 50000, 'La date de la pièce n''est pas dans la période correcte', 1
  end
------------------------------------------------------------------------
end
GO
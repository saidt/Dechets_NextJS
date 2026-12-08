/****** Object:  Trigger [dbo].[CLIENT_DECHET_SLD_INI_D]    Script Date: 08/12/2026 12:33:20 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[CLIENT_DECHET_SLD_INI_D] ON [dbo].[CLIENT_DECHET_SLD_INI]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Client_Code T_CODE15,
      @Date_Debut T_DATE_TIME,
      @Quantite T_QTE_15_3,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_CLIENT_DECHET_SLD_INI_D cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      CLIENT_CODE,
      DATE_DEBUT,
      QUANTITE,
      VALIDE
   from deleted

   open Curseur_CLIENT_DECHET_SLD_INI_D
   fetch next from Curseur_CLIENT_DECHET_SLD_INI_D into
      @Id,
      @Article_Code,
      @Client_Code,
      @Date_Debut,
      @Quantite,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
      begin try
         exec dbo.Client_Dechet_Sld_Ini_Delete
            @Id,
            @Article_Code,
            @Client_Code,
            @Date_Debut,
            @Quantite,
            @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_CLIENT_DECHET_SLD_INI_D into
         @Id,
         @Article_Code,
         @Client_Code,
         @Date_Debut,
         @Quantite,
         @Valide
   end
   close Curseur_CLIENT_DECHET_SLD_INI_D
   deallocate Curseur_CLIENT_DECHET_SLD_INI_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[CLIENT_DECHET_SLD_INI] ENABLE TRIGGER [CLIENT_DECHET_SLD_INI_D]
GO
/****** Object:  Trigger [dbo].[CLIENT_DECHET_SLD_INI_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[CLIENT_DECHET_SLD_INI_I] ON [dbo].[CLIENT_DECHET_SLD_INI]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Client_Code T_CODE15,
      @Date_Debut T_DATE_TIME,
      @Quantite T_QTE_15_3,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_CLIENT_DECHET_SLD_INI_I cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      CLIENT_CODE,
      DATE_DEBUT,
      QUANTITE,
      VALIDE
   from inserted

   open Curseur_CLIENT_DECHET_SLD_INI_I
   fetch next from Curseur_CLIENT_DECHET_SLD_INI_I into
      @Id,
      @Article_Code,
      @Client_Code,
      @Date_Debut,
      @Quantite,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
      begin try
         exec dbo.Client_Dechet_Sld_Ini_Insert
            @Id,
            @Article_Code,
            @Client_Code,
            @Date_Debut,
            @Quantite,
            @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_CLIENT_DECHET_SLD_INI_I into
         @Id,
         @Article_Code,
         @Client_Code,
         @Date_Debut,
         @Quantite,
         @Valide
   end
   close Curseur_CLIENT_DECHET_SLD_INI_I
   deallocate Curseur_CLIENT_DECHET_SLD_INI_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[CLIENT_DECHET_SLD_INI] ENABLE TRIGGER [CLIENT_DECHET_SLD_INI_I]
GO
/****** Object:  Trigger [dbo].[CLIENT_DECHET_SLD_INI_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[CLIENT_DECHET_SLD_INI_U] ON [dbo].[CLIENT_DECHET_SLD_INI]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id 
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id 
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Article_Code_D T_CODE20,
      @Article_Code_I T_CODE20,
      @Client_Code_D T_CODE15,
      @Client_Code_I T_CODE15,
      @Date_Debut_D T_DATE_TIME,
      @Date_Debut_I T_DATE_TIME,
      @Quantite_D T_QTE_15_3,
      @Quantite_I T_QTE_15_3,
      @Valide_D T_OUI_NON,
      @Valide_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_CLIENT_DECHET_SLD_INI_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.ARTICLE_CODE as ARTICLE_CODE_D,
      I.ARTICLE_CODE as ARTICLE_CODE_I,
      D.CLIENT_CODE as CLIENT_CODE_D,
      I.CLIENT_CODE as CLIENT_CODE_I,
      D.DATE_DEBUT as DATE_DEBUT_D,
      I.DATE_DEBUT as DATE_DEBUT_I,
      D.QUANTITE as QUANTITE_D,
      I.QUANTITE as QUANTITE_I,
      D.VALIDE as VALIDE_D,
      I.VALIDE as VALIDE_I
   from   deleted D, inserted I
   where  I.Id = D.Id  

   open Curseur_CLIENT_DECHET_SLD_INI_U
   fetch next from Curseur_CLIENT_DECHET_SLD_INI_U into
      @Id_D,
      @Id_I,
      @Article_Code_D,
      @Article_Code_I,
      @Client_Code_D,
      @Client_Code_I,
      @Date_Debut_D,
      @Date_Debut_I,
      @Quantite_D,
      @Quantite_I,
      @Valide_D,
      @Valide_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
         exec dbo.Client_Dechet_Sld_Ini_Update
            @Id_D,
            @Id_I,
            @Article_Code_D,
            @Article_Code_I,
            @Client_Code_D,
            @Client_Code_I,
            @Date_Debut_D,
            @Date_Debut_I,
            @Quantite_D,
            @Quantite_I,
            @Valide_D,
            @Valide_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_CLIENT_DECHET_SLD_INI_U into
         @Id_D,
         @Id_I,
         @Article_Code_D,
         @Article_Code_I,
         @Client_Code_D,
         @Client_Code_I,
         @Date_Debut_D,
         @Date_Debut_I,
         @Quantite_D,
         @Quantite_I,
         @Valide_D,
         @Valide_I
   end
   close Curseur_CLIENT_DECHET_SLD_INI_U
   deallocate Curseur_CLIENT_DECHET_SLD_INI_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[CLIENT_DECHET_SLD_INI] ENABLE TRIGGER [CLIENT_DECHET_SLD_INI_U]
GO
/****** Object:  Trigger [dbo].[ENVOI_FRS_DECHET_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[ENVOI_FRS_DECHET_D] ON [dbo].[ENVOI_FRS_DECHET]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Annee T_ANNEE,
      @No_Dos_Exp T_NUMERO,
      @No_Cmd_Exp T_NUMERO,
      @Date_Cmd T_DATE_TIME,
      @Quantite T_QUANTITE,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_ENVOI_FRS_DECHET_D cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      ANNEE,
      NO_DOS_EXP,
      NO_CMD_EXP,
      DATE_CMD,
      QUANTITE,
      VALIDE
   from deleted

   open Curseur_ENVOI_FRS_DECHET_D
   fetch next from Curseur_ENVOI_FRS_DECHET_D into
      @Id,
      @Article_Code,
      @Annee,
      @No_Dos_Exp,
      @No_Cmd_Exp,
      @Date_Cmd,
      @Quantite,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
      begin try
         exec dbo.Envoi_Frs_Dechet_Delete
            @Id,
            @Article_Code,
            @Annee,
            @No_Dos_Exp,
            @No_Cmd_Exp,
            @Date_Cmd,
            @Quantite,
            @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_ENVOI_FRS_DECHET_D into
         @Id,
         @Article_Code,
         @Annee,
         @No_Dos_Exp,
         @No_Cmd_Exp,
         @Date_Cmd,
         @Quantite,
         @Valide
   end
   close Curseur_ENVOI_FRS_DECHET_D
   deallocate Curseur_ENVOI_FRS_DECHET_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[ENVOI_FRS_DECHET] ENABLE TRIGGER [ENVOI_FRS_DECHET_D]
GO
/****** Object:  Trigger [dbo].[ENVOI_FRS_DECHET_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[ENVOI_FRS_DECHET_I] ON [dbo].[ENVOI_FRS_DECHET]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Annee T_ANNEE,
      @No_Dos_Exp T_NUMERO,
      @No_Cmd_Exp T_NUMERO,
      @Date_Cmd T_DATE_TIME,
      @Quantite T_QUANTITE,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_ENVOI_FRS_DECHET_I cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      ANNEE,
      NO_DOS_EXP,
      NO_CMD_EXP,
      DATE_CMD,
      QUANTITE,
      VALIDE
   from inserted

   open Curseur_ENVOI_FRS_DECHET_I
   fetch next from Curseur_ENVOI_FRS_DECHET_I into
      @Id,
      @Article_Code,
      @Annee,
      @No_Dos_Exp,
      @No_Cmd_Exp,
      @Date_Cmd,
      @Quantite,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
      begin try
         exec dbo.Envoi_Frs_Dechet_Insert
            @Id,
            @Article_Code,
            @Annee,
            @No_Dos_Exp,
            @No_Cmd_Exp,
            @Date_Cmd,
            @Quantite,
            @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_ENVOI_FRS_DECHET_I into
         @Id,
         @Article_Code,
         @Annee,
         @No_Dos_Exp,
         @No_Cmd_Exp,
         @Date_Cmd,
         @Quantite,
         @Valide
   end
   close Curseur_ENVOI_FRS_DECHET_I
   deallocate Curseur_ENVOI_FRS_DECHET_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[ENVOI_FRS_DECHET] ENABLE TRIGGER [ENVOI_FRS_DECHET_I]
GO
/****** Object:  Trigger [dbo].[ENVOI_FRS_DECHET_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[ENVOI_FRS_DECHET_U] ON [dbo].[ENVOI_FRS_DECHET]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select ID
             from   deleted
             where  not exists(select ID 
                               from   inserted
                               where  deleted.ID = inserted.ID)) or
      exists(select ID
             from   inserted
             where  not exists(select ID 
                               from   deleted
                               where  inserted.ID = deleted.ID)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Article_Code_D T_CODE20,
      @Article_Code_I T_CODE20,
      @Annee_D T_ANNEE,
      @Annee_I T_ANNEE,
      @No_Dos_Exp_D T_NUMERO,
      @No_Dos_Exp_I T_NUMERO,
      @No_Cmd_Exp_D T_NUMERO,
      @No_Cmd_Exp_I T_NUMERO,
      @Date_Cmd_D T_DATE_TIME,
      @Date_Cmd_I T_DATE_TIME,
      @Quantite_D T_QUANTITE,
      @Quantite_I T_QUANTITE,
      @Valide_D T_OUI_NON,
      @Valide_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_ENVOI_FRS_DECHET_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.ARTICLE_CODE as ARTICLE_CODE_D,
      I.ARTICLE_CODE as ARTICLE_CODE_I,
      D.ANNEE as ANNEE_D,
      I.ANNEE as ANNEE_I,
      D.NO_DOS_EXP as NO_DOS_EXP_D,
      I.NO_DOS_EXP as NO_DOS_EXP_I,
      D.NO_CMD_EXP as NO_CMD_EXP_D,
      I.NO_CMD_EXP as NO_CMD_EXP_I,
      D.DATE_CMD as DATE_CMD_D,
      I.DATE_CMD as DATE_CMD_I,
      D.QUANTITE as QUANTITE_D,
      I.QUANTITE as QUANTITE_I,
      D.VALIDE as VALIDE_D,
      I.VALIDE as VALIDE_I
   from   deleted D, inserted I
   where  I.ID = D.ID

   open Curseur_ENVOI_FRS_DECHET_U
   fetch next from Curseur_ENVOI_FRS_DECHET_U into
      @Id_D,
      @Id_I,
      @Article_Code_D,
      @Article_Code_I,
      @Annee_D,
      @Annee_I,
      @No_Dos_Exp_D,
      @No_Dos_Exp_I,
      @No_Cmd_Exp_D,
      @No_Cmd_Exp_I,
      @Date_Cmd_D,
      @Date_Cmd_I,
      @Quantite_D,
      @Quantite_I,
      @Valide_D,
      @Valide_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
         exec dbo.Envoi_Frs_Dechet_Update
            @Id_D,
            @Id_I,
            @Article_Code_D,
            @Article_Code_I,
            @Annee_D,
            @Annee_I,
            @No_Dos_Exp_D,
            @No_Dos_Exp_I,
            @No_Cmd_Exp_D,
            @No_Cmd_Exp_I,
            @Date_Cmd_D,
            @Date_Cmd_I,
            @Quantite_D,
            @Quantite_I,
            @Valide_D,
            @Valide_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_ENVOI_FRS_DECHET_U into
         @Id_D,
         @Id_I,
         @Article_Code_D,
         @Article_Code_I,
         @Annee_D,
         @Annee_I,
         @No_Dos_Exp_D,
         @No_Dos_Exp_I,
         @No_Cmd_Exp_D,
         @No_Cmd_Exp_I,
         @Date_Cmd_D,
         @Date_Cmd_I,
         @Quantite_D,
         @Quantite_I,
         @Valide_D,
         @Valide_I
   end
   close Curseur_ENVOI_FRS_DECHET_U
   deallocate Curseur_ENVOI_FRS_DECHET_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[ENVOI_FRS_DECHET] ENABLE TRIGGER [ENVOI_FRS_DECHET_U]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_D] ON [dbo].[REGLEMENT_DECHET]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Numero int,
      @Client_Code T_CODE15,
      @Date_Piece T_DATE_TIME,
      @Client_Raison_Sociale T_DESIGNATION,
      @Montant T_MONTANT,
      @Montant_Regle T_MONTANT,
      @Montant_Verse T_MONTANT,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_D cursor local fast_forward for
   select 
      NUMERO,
      CLIENT_CODE,
      DATE_PIECE,
      CLIENT_RAISON_SOCIALE,
      MONTANT,
      MONTANT_REGLE,
      MONTANT_VERSE,
      VALIDE
   from deleted

   open Curseur_REGLEMENT_DECHET_D
   fetch next from Curseur_REGLEMENT_DECHET_D into
      @Numero,
      @Client_Code,
      @Date_Piece,
      @Client_Raison_Sociale,
      @Montant,
      @Montant_Regle,
      @Montant_Verse,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Reglement_Dechet_Delete
			 @Numero,
			 @Client_Code,
			 @Date_Piece,
			 @Client_Raison_Sociale,
			 @Montant,
			 @Montant_Regle,
			 @Montant_Verse,
			 @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_D into
         @Numero,
         @Client_Code,
         @Date_Piece,
         @Client_Raison_Sociale,
         @Montant,
         @Montant_Regle,
         @Montant_Verse,
         @Valide
   end
   close Curseur_REGLEMENT_DECHET_D
   deallocate Curseur_REGLEMENT_DECHET_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET] ENABLE TRIGGER [REGLEMENT_DECHET_D]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_I] ON [dbo].[REGLEMENT_DECHET]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Numero int,
      @Client_Code T_CODE15,
      @Date_Piece T_DATE_TIME,
      @Client_Raison_Sociale T_DESIGNATION,
      @Montant T_MONTANT,
      @Montant_Regle T_MONTANT,
      @Montant_Verse T_MONTANT,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_I cursor local fast_forward for
   select 
      NUMERO,
      CLIENT_CODE,
      DATE_PIECE,
      CLIENT_RAISON_SOCIALE,
      MONTANT,
      MONTANT_REGLE,
      MONTANT_VERSE,
      VALIDE
   from inserted

   open Curseur_REGLEMENT_DECHET_I
   fetch next from Curseur_REGLEMENT_DECHET_I into
      @Numero,
      @Client_Code,
      @Date_Piece,
      @Client_Raison_Sociale,
      @Montant,
      @Montant_Regle,
      @Montant_Verse,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Reglement_Dechet_Insert
			 @Numero,
			 @Client_Code,
			 @Date_Piece,
			 @Client_Raison_Sociale,
			 @Montant,
			 @Montant_Regle,
			 @Montant_Verse,
			 @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_I into
         @Numero,
         @Client_Code,
         @Date_Piece,
         @Client_Raison_Sociale,
         @Montant,
         @Montant_Regle,
         @Montant_Verse,
         @Valide
   end
   close Curseur_REGLEMENT_DECHET_I
   deallocate Curseur_REGLEMENT_DECHET_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET] ENABLE TRIGGER [REGLEMENT_DECHET_I]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_U] ON [dbo].[REGLEMENT_DECHET]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Numero
             from   deleted
             where  not exists(select Numero
                               from   inserted
                               where  deleted.Numero = inserted.Numero)) or
      exists(select Numero
             from   inserted
             where  not exists(select Numero
                               from   deleted
                               where  inserted.Numero = deleted.Numero)) begin
      throw 50000, 'Interdiction de modifier Numero, !', 1
   end
-------------------------------------------------------------
   declare 
      @Numero_D int,
      @Numero_I int,
      @Client_Code_D T_CODE15,
      @Client_Code_I T_CODE15,
      @Date_Piece_D T_DATE_TIME,
      @Date_Piece_I T_DATE_TIME,
      @Client_Raison_Sociale_D T_DESIGNATION,
      @Client_Raison_Sociale_I T_DESIGNATION,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT,
      @Montant_Regle_D T_MONTANT,
      @Montant_Regle_I T_MONTANT,
      @Montant_Verse_D T_MONTANT,
      @Montant_Verse_I T_MONTANT,
      @Valide_D T_OUI_NON,
      @Valide_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_U cursor local fast_forward for
   select 
      D.NUMERO as NUMERO_D,
      I.NUMERO as NUMERO_I,
      D.CLIENT_CODE as CLIENT_CODE_D,
      I.CLIENT_CODE as CLIENT_CODE_I,
      D.DATE_PIECE as DATE_PIECE_D,
      I.DATE_PIECE as DATE_PIECE_I,
      D.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_D,
      I.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I,
      D.MONTANT_REGLE as MONTANT_REGLE_D,
      I.MONTANT_REGLE as MONTANT_REGLE_I,
      D.MONTANT_VERSE as MONTANT_VERSE_D,
      I.MONTANT_VERSE as MONTANT_VERSE_I,
      D.VALIDE as VALIDE_D,
      I.VALIDE as VALIDE_I
   from   deleted D, inserted I
   where  I.Numero = D.Numero

   open Curseur_REGLEMENT_DECHET_U
   fetch next from Curseur_REGLEMENT_DECHET_U into
      @Numero_D,
      @Numero_I,
      @Client_Code_D,
      @Client_Code_I,
      @Date_Piece_D,
      @Date_Piece_I,
      @Client_Raison_Sociale_D,
      @Client_Raison_Sociale_I,
      @Montant_D,
      @Montant_I,
      @Montant_Regle_D,
      @Montant_Regle_I,
      @Montant_Verse_D,
      @Montant_Verse_I,
      @Valide_D,
      @Valide_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
        exec dbo.Reglement_Dechet_Update
           @Numero_D,
           @Numero_I,
           @Client_Code_D,
           @Client_Code_I,
           @Date_Piece_D,
           @Date_Piece_I,
           @Client_Raison_Sociale_D,
           @Client_Raison_Sociale_I,
           @Montant_D,
           @Montant_I,
           @Montant_Regle_D,
           @Montant_Regle_I,
           @Montant_Verse_D,
           @Montant_Verse_I,
           @Valide_D,
           @Valide_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_U into
         @Numero_D,
         @Numero_I,
         @Client_Code_D,
         @Client_Code_I,
         @Date_Piece_D,
         @Date_Piece_I,
         @Client_Raison_Sociale_D,
         @Client_Raison_Sociale_I,
         @Montant_D,
         @Montant_I,
         @Montant_Regle_D,
         @Montant_Regle_I,
         @Montant_Verse_D,
         @Montant_Verse_I,
         @Valide_D,
         @Valide_I
   end
   close Curseur_REGLEMENT_DECHET_U
   deallocate Curseur_REGLEMENT_DECHET_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET] ENABLE TRIGGER [REGLEMENT_DECHET_U]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_LIGNE_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_LIGNE_D] ON [dbo].[REGLEMENT_DECHET_LIGNE]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Reglement_Dechet_Numero int,
      @Sortie_Dechet_Numero int,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_LIGNE_D cursor local fast_forward for
   select 
      ID,
      REGLEMENT_DECHET_NUMERO,
      SORTIE_DECHET_NUMERO,
      MONTANT
   from deleted

   open Curseur_REGLEMENT_DECHET_LIGNE_D
   fetch next from Curseur_REGLEMENT_DECHET_LIGNE_D into
      @Id,
      @Reglement_Dechet_Numero,
      @Sortie_Dechet_Numero,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Reglement_Dechet_Ligne_Delete
			 @Id,
			 @Reglement_Dechet_Numero,
			 @Sortie_Dechet_Numero,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_LIGNE_D into
         @Id,
         @Reglement_Dechet_Numero,
         @Sortie_Dechet_Numero,
         @Montant
   end
   close Curseur_REGLEMENT_DECHET_LIGNE_D
   deallocate Curseur_REGLEMENT_DECHET_LIGNE_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET_LIGNE] ENABLE TRIGGER [REGLEMENT_DECHET_LIGNE_D]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_LIGNE_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_LIGNE_I] ON [dbo].[REGLEMENT_DECHET_LIGNE]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Reglement_Dechet_Numero int,
      @Sortie_Dechet_Numero int,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_LIGNE_I cursor local fast_forward for 
   select 
      ID,
      REGLEMENT_DECHET_NUMERO,
      SORTIE_DECHET_NUMERO,
      MONTANT
   from inserted

   open Curseur_REGLEMENT_DECHET_LIGNE_I
   fetch next from Curseur_REGLEMENT_DECHET_LIGNE_I into
      @Id,
      @Reglement_Dechet_Numero,
      @Sortie_Dechet_Numero,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Reglement_Dechet_Ligne_Insert
			 @Id,
			 @Reglement_Dechet_Numero,
			 @Sortie_Dechet_Numero,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_LIGNE_I into
         @Id,
         @Reglement_Dechet_Numero,
         @Sortie_Dechet_Numero,
         @Montant
   end
   close Curseur_REGLEMENT_DECHET_LIGNE_I
   deallocate Curseur_REGLEMENT_DECHET_LIGNE_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET_LIGNE] ENABLE TRIGGER [REGLEMENT_DECHET_LIGNE_I]
GO
/****** Object:  Trigger [dbo].[REGLEMENT_DECHET_LIGNE_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[REGLEMENT_DECHET_LIGNE_U] ON [dbo].[REGLEMENT_DECHET_LIGNE]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Reglement_Dechet_Numero_D int,
      @Reglement_Dechet_Numero_I int,
      @Sortie_Dechet_Numero_D int,
      @Sortie_Dechet_Numero_I int,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT
-------------------------------------------------------------
   declare Curseur_REGLEMENT_DECHET_LIGNE_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.REGLEMENT_DECHET_NUMERO as REGLEMENT_DECHET_NUMERO_D,
      I.REGLEMENT_DECHET_NUMERO as REGLEMENT_DECHET_NUMERO_I,
      D.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_D,
      I.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I
   from   deleted D, inserted I
   where  I.Id = D.Id   

   open Curseur_REGLEMENT_DECHET_LIGNE_U
   fetch next from Curseur_REGLEMENT_DECHET_LIGNE_U into
      @Id_D,
      @Id_I,
      @Reglement_Dechet_Numero_D,
      @Reglement_Dechet_Numero_I,
      @Sortie_Dechet_Numero_D,
      @Sortie_Dechet_Numero_I,
      @Montant_D,
      @Montant_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Reglement_Dechet_Ligne_Update
			 @Id_D,
			 @Id_I,
			 @Reglement_Dechet_Numero_D,
			 @Reglement_Dechet_Numero_I,
			 @Sortie_Dechet_Numero_D,
			 @Sortie_Dechet_Numero_I,
			 @Montant_D,
			 @Montant_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_REGLEMENT_DECHET_LIGNE_U into
         @Id_D,
         @Id_I,
         @Reglement_Dechet_Numero_D,
         @Reglement_Dechet_Numero_I,
         @Sortie_Dechet_Numero_D,
         @Sortie_Dechet_Numero_I,
         @Montant_D,
         @Montant_I
   end
   close Curseur_REGLEMENT_DECHET_LIGNE_U
   deallocate Curseur_REGLEMENT_DECHET_LIGNE_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[REGLEMENT_DECHET_LIGNE] ENABLE TRIGGER [REGLEMENT_DECHET_LIGNE_U]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_D] ON [dbo].[RETOUR_DECHET]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare @Numero T_NUMERO,
           @Client_Code T_CODE15,
           @Client_Raison_Sociale T_DESIGNATION,
           @Date_Piece T_DATE_TIME,
           @Montant T_MONTANT,
           @Montant_Regle T_MONTANT,
		   @Valide T_OUI_NON,
		   @Controle T_OUI_NON
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_D cursor local fast_forward for 
   select NUMERO,
	 	  CLIENT_CODE,
		  CLIENT_RAISON_SOCIALE,
          DATE_PIECE,
		  MONTANT,
		  MONTANT_REGLE,
		  VALIDE,
		  CONTROLE
   from   deleted

   open Curseur_RETOUR_DECHET_D
   fetch next from Curseur_RETOUR_DECHET_D into 
      @Numero, 
	  @Client_Code, 
	  @Client_Raison_Sociale, 
	  @Date_Piece, 
	  @Montant, 
	  @Montant_Regle, 
	  @Valide, 
	  @Controle
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Delete
			 @Numero, 
			 @Client_Code, 
			 @Client_Raison_Sociale, 
			 @Date_Piece, 
			 @Montant, 
			 @Montant_Regle, 
			 @Valide, 
			 @Controle
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_RETOUR_DECHET_D into
	     @Numero, 
	     @Client_Code, 
	     @Client_Raison_Sociale, 
	     @Date_Piece, 
	     @Montant, 
	     @Montant_Regle, 
	     @Valide, 
	     @Controle
   end
   close Curseur_RETOUR_DECHET_D
   deallocate Curseur_RETOUR_DECHET_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET] ENABLE TRIGGER [RETOUR_DECHET_D]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_I] ON [dbo].[RETOUR_DECHET]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare @Numero T_NUMERO,
           @Client_Code T_CODE15,
           @Client_Raison_Sociale T_DESIGNATION,
           @Date_Piece T_DATE_TIME,
           @Montant T_MONTANT,
           @Montant_Regle T_MONTANT,
		   @Valide T_OUI_NON,
		   @Controle T_OUI_NON
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_I cursor local fast_forward for 
	select NUMERO,
				CLIENT_CODE,
				CLIENT_RAISON_SOCIALE,
				DATE_PIECE,
				MONTANT,
				MONTANT_REGLE,
				VALIDE,
				CONTROLE
		from   inserted

   open Curseur_RETOUR_DECHET_I
   fetch next from Curseur_RETOUR_DECHET_I into
      @Numero, 
	  @Client_Code, 
	  @Client_Raison_Sociale, 
	  @Date_Piece, 
	  @Montant, 
	  @Montant_Regle, 
	  @Valide, 
	  @Controle
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Insert
			 @Numero, 
			 @Client_Code, 
			 @Client_Raison_Sociale, 
			 @Date_Piece, 
			 @Montant, 
			 @Montant_Regle, 
			 @Valide, 
			 @Controle
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_RETOUR_DECHET_I into
	     @Numero, 
	     @Client_Code, 
	     @Client_Raison_Sociale, 
	     @Date_Piece, 
	     @Montant, 
	     @Montant_Regle, 
	     @Valide, 
	     @Controle

   end
   close Curseur_RETOUR_DECHET_I
   deallocate Curseur_RETOUR_DECHET_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET] ENABLE TRIGGER [RETOUR_DECHET_I]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_U] ON [dbo].[RETOUR_DECHET]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select NUMERO
             from   deleted
			 where  not exists(select NUMERO 
			                   from   inserted
							   where  deleted.NUMERO = inserted.NUMERO)) or
      exists(select NUMERO
             from   inserted
			 where  not exists(select NUMERO 
			                   from   deleted
							   where  inserted.NUMERO = deleted.NUMERO)) begin
      throw 50000, 'Interdiction de modifier NUMERO !', 1
   end
-------------------------------------------------------------
   declare @Numero_D T_NUMERO,
           @Numero_I T_NUMERO,
		   @Client_Code_D T_CODE15,
           @Client_Code_I T_CODE15,
           @Client_Raison_Sociale_D T_DESIGNATION,
           @Client_Raison_Sociale_I T_DESIGNATION,
           @Date_Piece_D T_DATE_TIME,
           @Date_Piece_I T_DATE_TIME,
           @Montant_D T_MONTANT,
           @Montant_I T_MONTANT,
           @Montant_Regle_D T_MONTANT,
           @Montant_Regle_I T_MONTANT,
		   @Valide_D T_OUI_NON,
		   @Valide_I T_OUI_NON,
		   @Controle_D T_OUI_NON,
		   @Controle_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_U cursor local fast_forward for 
   select 
		D.NUMERO as NUMERO_D,
		I.NUMERO as NUMERO_I,
		D.CLIENT_CODE as CLIENT_CODE_D,
		I.CLIENT_CODE as CLIENT_CODE_I,
		D.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_D,
		I.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_I,
		D.DATE_PIECE as DATE_PIECE_D,
		I.DATE_PIECE as DATE_PIECE_I,
		D.MONTANT as MONTANT_D,
		I.MONTANT as MONTANT_I,
		D.MONTANT_REGLE as MONTANT_REGLE_D,
		I.MONTANT_REGLE as MONTANT_REGLE_I,
		D.VALIDE as VALIDE_D,
		I.VALIDE as VALIDE_I,
		D.CONTROLE as CONTROLE_D,
		I.CONTROLE as CONTROLE_I
    from   deleted D, inserted I
	where  I.NUMERO = D.NUMERO

   open Curseur_RETOUR_DECHET_U
   fetch next from Curseur_RETOUR_DECHET_U into
      @Numero_D, 
      @Numero_I, 
	  @Client_Code_D, 
	  @Client_Code_I, 
	  @Client_Raison_Sociale_D, 
	  @Client_Raison_Sociale_I, 
	  @Date_Piece_D, 
	  @Date_Piece_I, 
	  @Montant_D, 
	  @Montant_I, 
	  @Montant_Regle_D, 
	  @Montant_Regle_I, 
	  @Valide_D, 
	  @Valide_I, 
	  @Controle_D,
	  @Controle_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Update
			 @Numero_D, 
			 @Numero_I, 
			 @Client_Code_D, 
			 @Client_Code_I, 
			 @Client_Raison_Sociale_D, 
			 @Client_Raison_Sociale_I, 
			 @Date_Piece_D, 
			 @Date_Piece_I, 
			 @Montant_D, 
			 @Montant_I, 
			 @Montant_Regle_D, 
			 @Montant_Regle_I, 
			 @Valide_D, 
			 @Valide_I, 
			 @Controle_D,
			 @Controle_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch

      fetch next from Curseur_RETOUR_DECHET_U into
         @Numero_D, 
         @Numero_I, 
	     @Client_Code_D, 
	     @Client_Code_I, 
	     @Client_Raison_Sociale_D, 
	     @Client_Raison_Sociale_I, 
	     @Date_Piece_D, 
	     @Date_Piece_I, 
	     @Montant_D, 
	     @Montant_I, 
	     @Montant_Regle_D, 
	     @Montant_Regle_I, 
	     @Valide_D, 
	     @Valide_I, 
	     @Controle_D,
	     @Controle_I
   end
   close Curseur_RETOUR_DECHET_U
   deallocate Curseur_RETOUR_DECHET_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET] ENABLE TRIGGER [RETOUR_DECHET_U]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_LIGNE_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_LIGNE_D] ON [dbo].[RETOUR_DECHET_LIGNE]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Retour_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_LIGNE_D cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      RETOUR_DECHET_NUMERO,
      UNITE,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      QUANTITE,
      PRIX_VENTE,
      MONTANT
   from deleted

   open Curseur_RETOUR_DECHET_LIGNE_D
   fetch next from Curseur_RETOUR_DECHET_LIGNE_D into
      @Id,
      @Article_Code,
      @Retour_Dechet_Numero,
      @Unite,
      @Ligne_Numero,
      @Article_Designation,
      @Quantite,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Ligne_Delete
			 @Id,
			 @Article_Code,
			 @Retour_Dechet_Numero,
			 @Unite,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Quantite,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_RETOUR_DECHET_LIGNE_D into
         @Id,
         @Article_Code,
         @Retour_Dechet_Numero,
         @Unite,
         @Ligne_Numero,
         @Article_Designation,
         @Quantite,
         @Prix_Vente,
         @Montant
   end
   close Curseur_RETOUR_DECHET_LIGNE_D
   deallocate Curseur_RETOUR_DECHET_LIGNE_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET_LIGNE] ENABLE TRIGGER [RETOUR_DECHET_LIGNE_D]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_LIGNE_I]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_LIGNE_I] ON [dbo].[RETOUR_DECHET_LIGNE]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Retour_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_LIGNE_I cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      RETOUR_DECHET_NUMERO,
      UNITE,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      QUANTITE,
      PRIX_VENTE,
      MONTANT
   from inserted

   open Curseur_RETOUR_DECHET_LIGNE_I
   fetch next from Curseur_RETOUR_DECHET_LIGNE_I into
      @Id,
      @Article_Code,
      @Retour_Dechet_Numero,
      @Unite,
      @Ligne_Numero,
      @Article_Designation,
      @Quantite,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Ligne_Insert
			 @Id,
			 @Article_Code,
			 @Retour_Dechet_Numero,
			 @Unite,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Quantite,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_RETOUR_DECHET_LIGNE_I into
         @Id,
         @Article_Code,
         @Retour_Dechet_Numero,
         @Unite,
         @Ligne_Numero,
         @Article_Designation,
         @Quantite,
         @Prix_Vente,
         @Montant
   end
   close Curseur_RETOUR_DECHET_LIGNE_I
   deallocate Curseur_RETOUR_DECHET_LIGNE_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET_LIGNE] ENABLE TRIGGER [RETOUR_DECHET_LIGNE_I]
GO
/****** Object:  Trigger [dbo].[RETOUR_DECHET_LIGNE_U]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[RETOUR_DECHET_LIGNE_U] ON [dbo].[RETOUR_DECHET_LIGNE]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Article_Code_D T_CODE20,
      @Article_Code_I T_CODE20,
      @Retour_Dechet_Numero_D int,
      @Retour_Dechet_Numero_I int,
      @Unite_D T_CODE10,
      @Unite_I T_CODE10,
      @Ligne_Numero_D T_NUMERO,
      @Ligne_Numero_I T_NUMERO,
      @Article_Designation_D T_DESIGNATION,
      @Article_Designation_I T_DESIGNATION,
      @Quantite_D T_QUANTITE,
      @Quantite_I T_QUANTITE,
      @Prix_Vente_D T_MONTANT,
      @Prix_Vente_I T_MONTANT,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT
-------------------------------------------------------------
   declare Curseur_RETOUR_DECHET_LIGNE_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.ARTICLE_CODE as ARTICLE_CODE_D,
      I.ARTICLE_CODE as ARTICLE_CODE_I,
      D.RETOUR_DECHET_NUMERO as RETOUR_DECHET_NUMERO_D,
      I.RETOUR_DECHET_NUMERO as RETOUR_DECHET_NUMERO_I,
      D.UNITE as UNITE_D,
      I.UNITE as UNITE_I,
      D.LIGNE_NUMERO as LIGNE_NUMERO_D,
      I.LIGNE_NUMERO as LIGNE_NUMERO_I,
      D.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_D,
      I.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_I,
      D.QUANTITE as QUANTITE_D,
      I.QUANTITE as QUANTITE_I,
      D.PRIX_VENTE as PRIX_VENTE_D,
      I.PRIX_VENTE as PRIX_VENTE_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I
   from   deleted D, inserted I
   where  I.Id = D.Id  

   open Curseur_RETOUR_DECHET_LIGNE_U
   fetch next from Curseur_RETOUR_DECHET_LIGNE_U into
      @Id_D,
      @Id_I,
      @Article_Code_D,
      @Article_Code_I,
      @Retour_Dechet_Numero_D,
      @Retour_Dechet_Numero_I,
      @Unite_D,
      @Unite_I,
      @Ligne_Numero_D,
      @Ligne_Numero_I,
      @Article_Designation_D,
      @Article_Designation_I,
      @Quantite_D,
      @Quantite_I,
      @Prix_Vente_D,
      @Prix_Vente_I,
      @Montant_D,
      @Montant_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Retour_Dechet_Ligne_Update
			 @Id_D,
			 @Id_I,
			 @Article_Code_D,
			 @Article_Code_I,
			 @Retour_Dechet_Numero_D,
			 @Retour_Dechet_Numero_I,
			 @Unite_D,
			 @Unite_I,
			 @Ligne_Numero_D,
			 @Ligne_Numero_I,
			 @Article_Designation_D,
			 @Article_Designation_I,
			 @Quantite_D,
			 @Quantite_I,
			 @Prix_Vente_D,
			 @Prix_Vente_I,
			 @Montant_D,
			 @Montant_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_RETOUR_DECHET_LIGNE_U into
         @Id_D,
         @Id_I,
         @Article_Code_D,
         @Article_Code_I,
         @Retour_Dechet_Numero_D,
         @Retour_Dechet_Numero_I,
         @Unite_D,
         @Unite_I,
         @Ligne_Numero_D,
         @Ligne_Numero_I,
         @Article_Designation_D,
         @Article_Designation_I,
         @Quantite_D,
         @Quantite_I,
         @Prix_Vente_D,
         @Prix_Vente_I,
         @Montant_D,
         @Montant_I
   end
   close Curseur_RETOUR_DECHET_LIGNE_U
   deallocate Curseur_RETOUR_DECHET_LIGNE_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[RETOUR_DECHET_LIGNE] ENABLE TRIGGER [RETOUR_DECHET_LIGNE_U]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_D]    Script Date: 08/12/2026 12:33:21 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_D] ON [dbo].[SORTIE_DECHET]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare @Numero T_NUMERO,
           @Client_Code T_CODE15,
           @Client_Raison_Sociale T_DESIGNATION,
           @Date_Piece T_DATE_TIME,
           @Montant T_MONTANT,
           @Montant_Regle T_MONTANT,
		   @Valide T_OUI_NON,
		   @Controle T_OUI_NON
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_D cursor local fast_forward for
	select NUMERO,
				CLIENT_CODE,
				CLIENT_RAISON_SOCIALE,
				DATE_PIECE,
				MONTANT,
				MONTANT_REGLE,
				VALIDE,
				CONTROLE
	from   deleted

   open Curseur_SORTIE_DECHET_D
   fetch next from Curseur_SORTIE_DECHET_D into 
      @Numero, 
	  @Client_Code, 
	  @Client_Raison_Sociale, 
	  @Date_Piece, 
	  @Montant, 
	  @Montant_Regle, 
	  @Valide, 
	  @Controle
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Delete
			 @Numero, 
			 @Client_Code, 
			 @Client_Raison_Sociale, 
			 @Date_Piece, 
			 @Montant, 
			 @Montant_Regle, 
			 @Valide, 
			 @Controle
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_D into
	     @Numero, 
	     @Client_Code, 
	     @Client_Raison_Sociale, 
	     @Date_Piece, 
	     @Montant, 
	     @Montant_Regle, 
	     @Valide, 
	     @Controle
   end
   close Curseur_SORTIE_DECHET_D
   deallocate Curseur_SORTIE_DECHET_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET] ENABLE TRIGGER [SORTIE_DECHET_D]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_I]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_I] ON [dbo].[SORTIE_DECHET]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare @Numero T_NUMERO,
           @Client_Code T_CODE15,
           @Client_Raison_Sociale T_DESIGNATION,
           @Date_Piece T_DATE_TIME,
           @Montant T_MONTANT,
           @Montant_Regle T_MONTANT,
		   @Valide T_OUI_NON,
		   @Controle T_OUI_NON
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_I cursor local fast_forward for 
	select NUMERO,
				CLIENT_CODE,
				CLIENT_RAISON_SOCIALE,
				DATE_PIECE,
				MONTANT,
				MONTANT_REGLE,
				VALIDE,
				CONTROLE
	from   inserted

   open Curseur_SORTIE_DECHET_I
   fetch next from Curseur_SORTIE_DECHET_I into
      @Numero, 
	  @Client_Code, 
	  @Client_Raison_Sociale, 
	  @Date_Piece, 
	  @Montant, 
	  @Montant_Regle, 
	  @Valide, 
	  @Controle
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Insert
			 @Numero, 
			 @Client_Code, 
			 @Client_Raison_Sociale, 
			 @Date_Piece, 
			 @Montant, 
			 @Montant_Regle, 
			 @Valide, 
			 @Controle
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_I into
	     @Numero, 
	     @Client_Code, 
	     @Client_Raison_Sociale, 
	     @Date_Piece, 
	     @Montant, 
	     @Montant_Regle, 
	     @Valide, 
	     @Controle

   end
   close Curseur_SORTIE_DECHET_I
   deallocate Curseur_SORTIE_DECHET_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET] ENABLE TRIGGER [SORTIE_DECHET_I]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_U]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_U] ON [dbo].[SORTIE_DECHET]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select NUMERO
             from   deleted
			 where  not exists(select NUMERO 
			                   from   inserted
							   where  deleted.NUMERO = inserted.NUMERO)) or
      exists(select NUMERO
             from   inserted
			 where  not exists(select NUMERO 
			                   from   deleted
							   where  inserted.NUMERO = deleted.NUMERO)) begin
      throw 50000, 'Interdiction de modifier NUMERO !', 1
   end
-------------------------------------------------------------
   declare @Numero_D T_NUMERO,
           @Numero_I T_NUMERO,
		   @Client_Code_D T_CODE15,
           @Client_Code_I T_CODE15,
           @Client_Raison_Sociale_D T_DESIGNATION,
           @Client_Raison_Sociale_I T_DESIGNATION,
           @Date_Piece_D T_DATE_TIME,
           @Date_Piece_I T_DATE_TIME,
           @Montant_D T_MONTANT,
           @Montant_I T_MONTANT,
           @Montant_Regle_D T_MONTANT,
           @Montant_Regle_I T_MONTANT,
		   @Valide_D T_OUI_NON,
		   @Valide_I T_OUI_NON,
		   @Controle_D T_OUI_NON,
		   @Controle_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_U cursor local fast_forward for 
	select 
		D.NUMERO as NUMERO_D,
		I.NUMERO as NUMERO_I,
		D.CLIENT_CODE as CLIENT_CODE_D,
		I.CLIENT_CODE as CLIENT_CODE_I,
		D.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_D,
		I.CLIENT_RAISON_SOCIALE as CLIENT_RAISON_SOCIALE_I,
		D.DATE_PIECE as DATE_PIECE_D,
		I.DATE_PIECE as DATE_PIECE_I,
		D.MONTANT as MONTANT_D,
		I.MONTANT as MONTANT_I,
		D.MONTANT_REGLE as MONTANT_REGLE_D,
		I.MONTANT_REGLE as MONTANT_REGLE_I,
		D.VALIDE as VALIDE_D,
		I.VALIDE as VALIDE_I,
		D.CONTROLE as CONTROLE_D,
		I.CONTROLE as CONTROLE_I
	from   deleted D, inserted I
	where  I.NUMERO = D.NUMERO

   open Curseur_SORTIE_DECHET_U
   fetch next from Curseur_SORTIE_DECHET_U into
      @Numero_D, 
      @Numero_I, 
	  @Client_Code_D, 
	  @Client_Code_I, 
	  @Client_Raison_Sociale_D, 
	  @Client_Raison_Sociale_I, 
	  @Date_Piece_D, 
	  @Date_Piece_I, 
	  @Montant_D, 
	  @Montant_I, 
	  @Montant_Regle_D, 
	  @Montant_Regle_I, 
	  @Valide_D, 
	  @Valide_I, 
	  @Controle_D,
	  @Controle_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Update
			 @Numero_D, 
			 @Numero_I, 
			 @Client_Code_D, 
			 @Client_Code_I, 
			 @Client_Raison_Sociale_D, 
			 @Client_Raison_Sociale_I, 
			 @Date_Piece_D, 
			 @Date_Piece_I, 
			 @Montant_D, 
			 @Montant_I, 
			 @Montant_Regle_D, 
			 @Montant_Regle_I, 
			 @Valide_D, 
			 @Valide_I, 
			 @Controle_D,
			 @Controle_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch

      fetch next from Curseur_SORTIE_DECHET_U into
         @Numero_D, 
         @Numero_I, 
	     @Client_Code_D, 
	     @Client_Code_I, 
	     @Client_Raison_Sociale_D, 
	     @Client_Raison_Sociale_I, 
	     @Date_Piece_D, 
	     @Date_Piece_I, 
	     @Montant_D, 
	     @Montant_I, 
	     @Montant_Regle_D, 
	     @Montant_Regle_I, 
	     @Valide_D, 
	     @Valide_I, 
	     @Controle_D,
	     @Controle_I
   end
   close Curseur_SORTIE_DECHET_U
   deallocate Curseur_SORTIE_DECHET_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET] ENABLE TRIGGER [SORTIE_DECHET_U]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_DETAIL_D]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_DETAIL_D] ON [dbo].[SORTIE_DECHET_DETAIL]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Poids T_QUANTITE,
      @Ml T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_DETAIL_D cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      SORTIE_DECHET_NUMERO,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      POIDS,
      ML,
      PRIX_VENTE,
      MONTANT
   from deleted

   open Curseur_SORTIE_DECHET_DETAIL_D
   fetch next from Curseur_SORTIE_DECHET_DETAIL_D into
      @Id,
      @Article_Code,
      @Sortie_Dechet_Numero,
      @Ligne_Numero,
      @Article_Designation,
      @Poids,
      @Ml,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Detail_Delete
			 @Id,
			 @Article_Code,
			 @Sortie_Dechet_Numero,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Poids,
			 @Ml,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_DETAIL_D into
         @Id,
         @Article_Code,
         @Sortie_Dechet_Numero,
         @Ligne_Numero,
         @Article_Designation,
         @Poids,
         @Ml,
         @Prix_Vente,
         @Montant
   end
   close Curseur_SORTIE_DECHET_DETAIL_D
   deallocate Curseur_SORTIE_DECHET_DETAIL_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_DETAIL] ENABLE TRIGGER [SORTIE_DECHET_DETAIL_D]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_DETAIL_I]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_DETAIL_I] ON [dbo].[SORTIE_DECHET_DETAIL]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Poids T_QUANTITE,
      @Ml T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_DETAIL_I cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      SORTIE_DECHET_NUMERO,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      POIDS,
      ML,
      PRIX_VENTE,
      MONTANT
   from inserted

   open Curseur_SORTIE_DECHET_DETAIL_I
   fetch next from Curseur_SORTIE_DECHET_DETAIL_I into
      @Id,
      @Article_Code,
      @Sortie_Dechet_Numero,
      @Ligne_Numero,
      @Article_Designation,
      @Poids,
      @Ml,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Detail_Insert
			 @Id,
			 @Article_Code,
			 @Sortie_Dechet_Numero,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Poids,
			 @Ml,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_DETAIL_I into
         @Id,
         @Article_Code,
         @Sortie_Dechet_Numero,
         @Ligne_Numero,
         @Article_Designation,
         @Poids,
         @Ml,
         @Prix_Vente,
         @Montant
   end
   close Curseur_SORTIE_DECHET_DETAIL_I
   deallocate Curseur_SORTIE_DECHET_DETAIL_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_DETAIL] ENABLE TRIGGER [SORTIE_DECHET_DETAIL_I]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_DETAIL_U]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_DETAIL_U] ON [dbo].[SORTIE_DECHET_DETAIL]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Article_Code_D T_CODE20,
      @Article_Code_I T_CODE20,
      @Sortie_Dechet_Numero_D int,
      @Sortie_Dechet_Numero_I int,
      @Ligne_Numero_D T_NUMERO,
      @Ligne_Numero_I T_NUMERO,
      @Article_Designation_D T_DESIGNATION,
      @Article_Designation_I T_DESIGNATION,
      @Poids_D T_QUANTITE,
      @Poids_I T_QUANTITE,
      @Ml_D T_QUANTITE,
      @Ml_I T_QUANTITE,
      @Prix_Vente_D T_MONTANT,
      @Prix_Vente_I T_MONTANT,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_DETAIL_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.ARTICLE_CODE as ARTICLE_CODE_D,
      I.ARTICLE_CODE as ARTICLE_CODE_I,
      D.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_D,
      I.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_I,
      D.LIGNE_NUMERO as LIGNE_NUMERO_D,
      I.LIGNE_NUMERO as LIGNE_NUMERO_I,
      D.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_D,
      I.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_I,
      D.POIDS as POIDS_D,
      I.POIDS as POIDS_I,
      D.ML as ML_D,
      I.ML as ML_I,
      D.PRIX_VENTE as PRIX_VENTE_D,
      I.PRIX_VENTE as PRIX_VENTE_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I
   from   deleted D, inserted I
   where  I.Id = D.Id  

   open Curseur_SORTIE_DECHET_DETAIL_U
   fetch next from Curseur_SORTIE_DECHET_DETAIL_U into
      @Id_D,
      @Id_I,
      @Article_Code_D,
      @Article_Code_I,
      @Sortie_Dechet_Numero_D,
      @Sortie_Dechet_Numero_I,
      @Ligne_Numero_D,
      @Ligne_Numero_I,
      @Article_Designation_D,
      @Article_Designation_I,
      @Poids_D,
      @Poids_I,
      @Ml_D,
      @Ml_I,
      @Prix_Vente_D,
      @Prix_Vente_I,
      @Montant_D,
      @Montant_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Detail_Update
			 @Id_D,
			 @Id_I,
			 @Article_Code_D,
			 @Article_Code_I,
			 @Sortie_Dechet_Numero_D,
			 @Sortie_Dechet_Numero_I,
			 @Ligne_Numero_D,
			 @Ligne_Numero_I,
			 @Article_Designation_D,
			 @Article_Designation_I,
			 @Poids_D,
			 @Poids_I,
			 @Ml_D,
			 @Ml_I,
			 @Prix_Vente_D,
			 @Prix_Vente_I,
			 @Montant_D,
			 @Montant_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_DETAIL_U into
         @Id_D,
         @Id_I,
         @Article_Code_D,
         @Article_Code_I,
         @Sortie_Dechet_Numero_D,
         @Sortie_Dechet_Numero_I,
         @Ligne_Numero_D,
         @Ligne_Numero_I,
         @Article_Designation_D,
         @Article_Designation_I,
         @Poids_D,
         @Poids_I,
         @Ml_D,
         @Ml_I,
         @Prix_Vente_D,
         @Prix_Vente_I,
         @Montant_D,
         @Montant_I
   end
   close Curseur_SORTIE_DECHET_DETAIL_U
   deallocate Curseur_SORTIE_DECHET_DETAIL_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_DETAIL] ENABLE TRIGGER [SORTIE_DECHET_DETAIL_U]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_LIGNE_D]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_LIGNE_D] ON [dbo].[SORTIE_DECHET_LIGNE]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_LIGNE_D cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      SORTIE_DECHET_NUMERO,
      UNITE,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      QUANTITE,
      PRIX_VENTE,
      MONTANT
   from deleted

   open Curseur_SORTIE_DECHET_LIGNE_D
   fetch next from Curseur_SORTIE_DECHET_LIGNE_D into
      @Id,
      @Article_Code,
      @Sortie_Dechet_Numero,
      @Unite,
      @Ligne_Numero,
      @Article_Designation,
      @Quantite,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Ligne_Delete
			 @Id,
			 @Article_Code,
			 @Sortie_Dechet_Numero,
			 @Unite,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Quantite,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_LIGNE_D into
         @Id,
         @Article_Code,
         @Sortie_Dechet_Numero,
         @Unite,
         @Ligne_Numero,
         @Article_Designation,
         @Quantite,
         @Prix_Vente,
         @Montant
   end
   close Curseur_SORTIE_DECHET_LIGNE_D
   deallocate Curseur_SORTIE_DECHET_LIGNE_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_LIGNE] ENABLE TRIGGER [SORTIE_DECHET_LIGNE_D]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_LIGNE_I]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_LIGNE_I] ON [dbo].[SORTIE_DECHET_LIGNE]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Article_Code T_CODE20,
      @Sortie_Dechet_Numero int,
      @Unite T_CODE10,
      @Ligne_Numero T_NUMERO,
      @Article_Designation T_DESIGNATION,
      @Quantite T_QUANTITE,
      @Prix_Vente T_MONTANT,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_LIGNE_I cursor local fast_forward for
   select 
      ID,
      ARTICLE_CODE,
      SORTIE_DECHET_NUMERO,
      UNITE,
      LIGNE_NUMERO,
      ARTICLE_DESIGNATION,
      QUANTITE,
      PRIX_VENTE,
      MONTANT
   from inserted

   open Curseur_SORTIE_DECHET_LIGNE_I
   fetch next from Curseur_SORTIE_DECHET_LIGNE_I into
      @Id,
      @Article_Code,
      @Sortie_Dechet_Numero,
      @Unite,
      @Ligne_Numero,
      @Article_Designation,
      @Quantite,
      @Prix_Vente,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Ligne_Insert
			 @Id,
			 @Article_Code,
			 @Sortie_Dechet_Numero,
			 @Unite,
			 @Ligne_Numero,
			 @Article_Designation,
			 @Quantite,
			 @Prix_Vente,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_LIGNE_I into
         @Id,
         @Article_Code,
         @Sortie_Dechet_Numero,
         @Unite,
         @Ligne_Numero,
         @Article_Designation,
         @Quantite,
         @Prix_Vente,
         @Montant
   end
   close Curseur_SORTIE_DECHET_LIGNE_I
   deallocate Curseur_SORTIE_DECHET_LIGNE_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_LIGNE] ENABLE TRIGGER [SORTIE_DECHET_LIGNE_I]
GO
/****** Object:  Trigger [dbo].[SORTIE_DECHET_LIGNE_U]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[SORTIE_DECHET_LIGNE_U] ON [dbo].[SORTIE_DECHET_LIGNE]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Article_Code_D T_CODE20,
      @Article_Code_I T_CODE20,
      @Sortie_Dechet_Numero_D int,
      @Sortie_Dechet_Numero_I int,
      @Unite_D T_CODE10,
      @Unite_I T_CODE10,
      @Ligne_Numero_D T_NUMERO,
      @Ligne_Numero_I T_NUMERO,
      @Article_Designation_D T_DESIGNATION,
      @Article_Designation_I T_DESIGNATION,
      @Quantite_D T_QUANTITE,
      @Quantite_I T_QUANTITE,
      @Prix_Vente_D T_MONTANT,
      @Prix_Vente_I T_MONTANT,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT
-------------------------------------------------------------
   declare Curseur_SORTIE_DECHET_LIGNE_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.ARTICLE_CODE as ARTICLE_CODE_D,
      I.ARTICLE_CODE as ARTICLE_CODE_I,
      D.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_D,
      I.SORTIE_DECHET_NUMERO as SORTIE_DECHET_NUMERO_I,
      D.UNITE as UNITE_D,
      I.UNITE as UNITE_I,
      D.LIGNE_NUMERO as LIGNE_NUMERO_D,
      I.LIGNE_NUMERO as LIGNE_NUMERO_I,
      D.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_D,
      I.ARTICLE_DESIGNATION as ARTICLE_DESIGNATION_I,
      D.QUANTITE as QUANTITE_D,
      I.QUANTITE as QUANTITE_I,
      D.PRIX_VENTE as PRIX_VENTE_D,
      I.PRIX_VENTE as PRIX_VENTE_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I
   from   deleted D, inserted I
   where  I.Id = D.Id  

   open Curseur_SORTIE_DECHET_LIGNE_U
   fetch next from Curseur_SORTIE_DECHET_LIGNE_U into
      @Id_D,
      @Id_I,
      @Article_Code_D,
      @Article_Code_I,
      @Sortie_Dechet_Numero_D,
      @Sortie_Dechet_Numero_I,
      @Unite_D,
      @Unite_I,
      @Ligne_Numero_D,
      @Ligne_Numero_I,
      @Article_Designation_D,
      @Article_Designation_I,
      @Quantite_D,
      @Quantite_I,
      @Prix_Vente_D,
      @Prix_Vente_I,
      @Montant_D,
      @Montant_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Sortie_Dechet_Ligne_Update
			 @Id_D,
			 @Id_I,
			 @Article_Code_D,
			 @Article_Code_I,
			 @Sortie_Dechet_Numero_D,
			 @Sortie_Dechet_Numero_I,
			 @Unite_D,
			 @Unite_I,
			 @Ligne_Numero_D,
			 @Ligne_Numero_I,
			 @Article_Designation_D,
			 @Article_Designation_I,
			 @Quantite_D,
			 @Quantite_I,
			 @Prix_Vente_D,
			 @Prix_Vente_I,
			 @Montant_D,
			 @Montant_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_SORTIE_DECHET_LIGNE_U into
         @Id_D,
         @Id_I,
         @Article_Code_D,
         @Article_Code_I,
         @Sortie_Dechet_Numero_D,
         @Sortie_Dechet_Numero_I,
         @Unite_D,
         @Unite_I,
         @Ligne_Numero_D,
         @Ligne_Numero_I,
         @Article_Designation_D,
         @Article_Designation_I,
         @Quantite_D,
         @Quantite_I,
         @Prix_Vente_D,
         @Prix_Vente_I,
         @Montant_D,
         @Montant_I
   end
   close Curseur_SORTIE_DECHET_LIGNE_U
   deallocate Curseur_SORTIE_DECHET_LIGNE_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[SORTIE_DECHET_LIGNE] ENABLE TRIGGER [SORTIE_DECHET_LIGNE_U]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_D]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_D] ON [dbo].[VERSEMENT_DECHET]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Numero int,
      @Date_Piece T_DATE_TIME,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_D cursor local fast_forward for 
   select 
      NUMERO,
      DATE_PIECE,
      VALIDE
   from deleted

   open Curseur_VERSEMENT_DECHET_D
   fetch next from Curseur_VERSEMENT_DECHET_D into
      @Numero,
      @Date_Piece,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Versement_Dechet_Delete
			 @Numero,
			 @Date_Piece,
			 @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_D into
         @Numero,
         @Date_Piece,
         @Valide
   end
   close Curseur_VERSEMENT_DECHET_D
   deallocate Curseur_VERSEMENT_DECHET_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET] ENABLE TRIGGER [VERSEMENT_DECHET_D]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_I]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_I] ON [dbo].[VERSEMENT_DECHET]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Numero int,
      @Date_Piece T_DATE_TIME,
      @Valide T_OUI_NON
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_I cursor local fast_forward for
   select 
      NUMERO,
      DATE_PIECE,
      VALIDE
   from inserted

   open Curseur_VERSEMENT_DECHET_I
   fetch next from Curseur_VERSEMENT_DECHET_I into
      @Numero,
      @Date_Piece,
      @Valide
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Versement_Dechet_Insert
			 @Numero,
			 @Date_Piece,
			 @Valide
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_I into
         @Numero,
         @Date_Piece,
         @Valide
   end
   close Curseur_VERSEMENT_DECHET_I
   deallocate Curseur_VERSEMENT_DECHET_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET] ENABLE TRIGGER [VERSEMENT_DECHET_I]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_U]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_U] ON [dbo].[VERSEMENT_DECHET]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Numero
             from   deleted
             where  not exists(select Numero
                               from   inserted
                               where  deleted.Numero = inserted.Numero)) or
      exists(select Numero
             from   inserted
             where  not exists(select Numero
                               from   deleted
                               where  inserted.Numero = deleted.Numero)) begin
      throw 50000, 'Interdiction de modifier Numero, !', 1
   end
-------------------------------------------------------------
   declare 
      @Numero_D int,
      @Numero_I int,
      @Date_Piece_D T_DATE_TIME,
      @Date_Piece_I T_DATE_TIME,
      @Valide_D T_OUI_NON,
      @Valide_I T_OUI_NON
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_U cursor local fast_forward for
   select 
      D.NUMERO as NUMERO_D,
      I.NUMERO as NUMERO_I,
      D.DATE_PIECE as DATE_PIECE_D,
      I.DATE_PIECE as DATE_PIECE_I,
      D.VALIDE as VALIDE_D,
      I.VALIDE as VALIDE_I
   from   deleted D, inserted I
   where  I.Numero = D.Numero  

   open Curseur_VERSEMENT_DECHET_U
   fetch next from Curseur_VERSEMENT_DECHET_U into
      @Numero_D,
      @Numero_I,
      @Date_Piece_D,
      @Date_Piece_I,
      @Valide_D,
      @Valide_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Versement_Dechet_Update
			 @Numero_D,
			 @Numero_I,
			 @Date_Piece_D,
			 @Date_Piece_I,
			 @Valide_D,
			 @Valide_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_U into
         @Numero_D,
         @Numero_I,
         @Date_Piece_D,
         @Date_Piece_I,
         @Valide_D,
         @Valide_I
   end
   close Curseur_VERSEMENT_DECHET_U
   deallocate Curseur_VERSEMENT_DECHET_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET] ENABLE TRIGGER [VERSEMENT_DECHET_U]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_LIGNE_D]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_LIGNE_D] ON [dbo].[VERSEMENT_DECHET_LIGNE]
FOR DELETE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Reglement_Dechet_Numero int,
      @Versement_Dechet_Numero int,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_LIGNE_D cursor local fast_forward for
   select 
      ID,
      REGLEMENT_DECHET_NUMERO,
      VERSEMENT_DECHET_NUMERO,
      MONTANT
   from deleted

   open Curseur_VERSEMENT_DECHET_LIGNE_D
   fetch next from Curseur_VERSEMENT_DECHET_LIGNE_D into
      @Id,
      @Reglement_Dechet_Numero,
      @Versement_Dechet_Numero,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Versement_Dechet_Ligne_Delete
			 @Id,
			 @Reglement_Dechet_Numero,
			 @Versement_Dechet_Numero,
			 @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_LIGNE_D into
         @Id,
         @Reglement_Dechet_Numero,
         @Versement_Dechet_Numero,
         @Montant
   end
   close Curseur_VERSEMENT_DECHET_LIGNE_D
   deallocate Curseur_VERSEMENT_DECHET_LIGNE_D
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET_LIGNE] ENABLE TRIGGER [VERSEMENT_DECHET_LIGNE_D]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_LIGNE_I]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_LIGNE_I] ON [dbo].[VERSEMENT_DECHET_LIGNE]
FOR INSERT
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   declare 
      @Id int,
      @Reglement_Dechet_Numero int,
      @Versement_Dechet_Numero int,
      @Montant T_MONTANT
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_LIGNE_I cursor local fast_forward for
   select 
      ID,
      REGLEMENT_DECHET_NUMERO,
      VERSEMENT_DECHET_NUMERO,
      MONTANT
   from inserted

   open Curseur_VERSEMENT_DECHET_LIGNE_I
   fetch next from Curseur_VERSEMENT_DECHET_LIGNE_I into
      @Id,
      @Reglement_Dechet_Numero,
      @Versement_Dechet_Numero,
      @Montant
   while (@@FETCH_STATUS <> -1) begin
	  begin try
    exec dbo.Versement_Dechet_Ligne_Insert
        @Id,
        @Reglement_Dechet_Numero,
        @Versement_Dechet_Numero,
        @Montant
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_LIGNE_I into
         @Id,
         @Reglement_Dechet_Numero,
         @Versement_Dechet_Numero,
         @Montant
   end
   close Curseur_VERSEMENT_DECHET_LIGNE_I
   deallocate Curseur_VERSEMENT_DECHET_LIGNE_I
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET_LIGNE] ENABLE TRIGGER [VERSEMENT_DECHET_LIGNE_I]
GO
/****** Object:  Trigger [dbo].[VERSEMENT_DECHET_LIGNE_U]    Script Date: 08/12/2026 12:33:22 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER TRIGGER [dbo].[VERSEMENT_DECHET_LIGNE_U] ON [dbo].[VERSEMENT_DECHET_LIGNE]
FOR UPDATE
AS
begin
-------------------------------------------------------------
  set nocount on;
-------------------------------------------------------------
   if exists(select Id
             from   deleted
             where  not exists(select Id
                               from   inserted
                               where  deleted.Id = inserted.Id)) or
      exists(select Id
             from   inserted
             where  not exists(select Id
                               from   deleted
                               where  inserted.Id = deleted.Id)) begin
      throw 50000, 'Interdiction de modifier Id, !', 1
   end
-------------------------------------------------------------
   declare 
      @Id_D int,
      @Id_I int,
      @Reglement_Dechet_Numero_D int,
      @Reglement_Dechet_Numero_I int,
      @Versement_Dechet_Numero_D int,
      @Versement_Dechet_Numero_I int,
      @Montant_D T_MONTANT,
      @Montant_I T_MONTANT
-------------------------------------------------------------
   declare Curseur_VERSEMENT_DECHET_LIGNE_U cursor local fast_forward for
   select 
      D.ID as ID_D,
      I.ID as ID_I,
      D.REGLEMENT_DECHET_NUMERO as REGLEMENT_DECHET_NUMERO_D,
      I.REGLEMENT_DECHET_NUMERO as REGLEMENT_DECHET_NUMERO_I,
      D.VERSEMENT_DECHET_NUMERO as VERSEMENT_DECHET_NUMERO_D,
      I.VERSEMENT_DECHET_NUMERO as VERSEMENT_DECHET_NUMERO_I,
      D.MONTANT as MONTANT_D,
      I.MONTANT as MONTANT_I
   from   deleted D, inserted I
   where  I.Id = D.Id 

   open Curseur_VERSEMENT_DECHET_LIGNE_U
   fetch next from Curseur_VERSEMENT_DECHET_LIGNE_U into
      @Id_D,
      @Id_I,
      @Reglement_Dechet_Numero_D,
      @Reglement_Dechet_Numero_I,
      @Versement_Dechet_Numero_D,
      @Versement_Dechet_Numero_I,
      @Montant_D,
      @Montant_I
   while (@@FETCH_STATUS <> -1) begin
	  begin try
		  exec dbo.Versement_Dechet_Ligne_Update
			 @Id_D,
			 @Id_I,
			 @Reglement_Dechet_Numero_D,
			 @Reglement_Dechet_Numero_I,
			 @Versement_Dechet_Numero_D,
			 @Versement_Dechet_Numero_I,
			 @Montant_D,
			 @Montant_I
      end try
      begin catch
         if @@TRANCOUNT > 0 begin
            rollback transaction;
		 end;
		 throw;
      end catch
      fetch next from Curseur_VERSEMENT_DECHET_LIGNE_U into
         @Id_D,
         @Id_I,
         @Reglement_Dechet_Numero_D,
         @Reglement_Dechet_Numero_I,
         @Versement_Dechet_Numero_D,
         @Versement_Dechet_Numero_I,
         @Montant_D,
         @Montant_I
   end
   close Curseur_VERSEMENT_DECHET_LIGNE_U
   deallocate Curseur_VERSEMENT_DECHET_LIGNE_U
-------------------------------------------------------------
end
GO
ALTER TABLE [dbo].[VERSEMENT_DECHET_LIGNE] ENABLE TRIGGER [VERSEMENT_DECHET_LIGNE_U]
GO

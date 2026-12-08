create TRIGGER [dbo].[SORTIE_DECHET_I] ON [dbo].[SORTIE_DECHET]
FOR INSERT
AS
begin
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
   declare Curseur_SORTIE_DECHET_I CURSOR 
   for     select NUMERO,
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

create TRIGGER [dbo].[SORTIE_DECHET_U] ON [dbo].[SORTIE_DECHET]
FOR UPDATE
AS
begin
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
      raiserror ('Interdiction de modifier NUMERO !',16,-1)
	  return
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
   declare Curseur_SORTIE_DECHET_U CURSOR 
   for select 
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

create TRIGGER [dbo].[SORTIE_DECHET_D] ON [dbo].[SORTIE_DECHET]
FOR DELETE
AS
begin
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
   declare Curseur_SORTIE_DECHET_D CURSOR 
   for     select NUMERO,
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
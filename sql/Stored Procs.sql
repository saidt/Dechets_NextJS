CREATE procedure [dbo].[Sortie_Dechet_Insert]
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
   if @Valide = 'O' begin
      raiserror ('Cette sortie déchet est validée et ne peut ête insérée',16,-1)
	  return
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    raiserror ('La date de la pièce n''est pas dans la période correcte',16,-1)
    return
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET+(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end

CREATE procedure [dbo].[Sortie_Dechet_Update]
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
   if (@Controle_Delete = @Controle_Insert) begin
      if (@Valide_Delete = 'O') and (@Valide_Insert = 'O') begin
	     if (@Montant_Regle_Delete = @Montant_Regle_Insert) begin
            raiserror ('Cette sortie déchet a été validée et ne peut ête modifiée',16,-1)
	        return
         end      
	  end
   end
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece_Delete))='N' or
     (select dbo.est_DATE_CORRECTE(@Date_Piece_Insert))='N' begin
    raiserror ('La date de la pièce n''est pas dans la période correcte',16,-1)
    return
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

CREATE procedure [dbo].[Sortie_Dechet_Delete]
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
   if @Valide = 'O' begin
      raiserror ('Cette sortie déchet a été validée et ne peut ête supprimée',16,-1)
	  return
   end      
------------------------------------------------------------------------
  if (select dbo.est_DATE_CORRECTE(@Date_Piece))='N' begin
    raiserror ('La date de la pièce n''est pas dans la période correcte',16,-1)
    return
  end
------------------------------------------------------------------------
  if @Montant-@Montant_Regle <> 0 begin
    update CLIENT_DECHET
    set    SOLDE_DECHET=SOLDE_DECHET-(@Montant-@Montant_Regle)
    where  CODE = @Client_Code
  end
------------------------------------------------------------------------
end


# Local AI – webdemo

En statisk hjemmeside, der kører Llama 3.2 3B Instruct direkte i den besøgendes browser med WebLLM/WebGPU.

## Vigtigt om modellen

Din BAT-fil bruger `ollama run llama3.2`, som normalt er Llama 3.2 3B Instruct. Denne demo bruger den browseroptimerede WebLLM-variant `Llama-3.2-3B-Instruct-q4f16_1-MLC`.

Det er samme Llama 3.2 3B Instruct-modelfamilie, men en anden kvantisering/format og en anden runtime end Ollama. Det er derfor ikke en bit-for-bit kopi af Ollamas lokale modelpakke.

## Krav hos den, der tester

- En nyere browser med WebGPU, helst Chrome eller Edge på computer.
- Nok ledig grafik-/systemhukommelse. Modellen kræver omkring 2,2 GB estimeret VRAM.
- Første opstart henter omkring 2,2 GB modeldata. Det kan tage lidt tid.
- Modellen kører på den besøgendes egen computer. Din computer skal ikke være tændt, og samtalerne sendes ikke til en AI-backend.

Hvis lærerens computer ikke understøtter WebGPU eller har for lidt hukommelse, kan demoen muligvis ikke starte.

## Kør lokalt

Installer Node.js (LTS), åbn en terminal i projektmappen, og kør:

```bash
npm install
npm run dev
```

Åbn den lokale adresse, som Vite viser i terminalen.

## Udgiv gratis med GitHub Pages

1. Opret et GitHub-repository, fx `local-ai-demo`.
2. Upload alle filerne i denne mappe til repositoryets rod.
3. Gå til **Settings → Pages**.
4. Under **Build and deployment** vælges **GitHub Actions**.
5. Workflowet i `.github/workflows/deploy.yml` bygger og udgiver siden automatisk, når du pusher til `main`.
6. Vent på, at workflowet bliver grønt. GitHub viser derefter hjemmesidens adresse under **Settings → Pages**.

Hvis repositoryet hedder noget andet end `local-ai-demo`, virker workflowet stadig, fordi Vite bruger relative stier.

## Privatliv

Denne demo har ingen server-side chat-backend. Modelvægtene hentes fra modeludbyderens CDN ved første opstart, og selve chat-inferensen foregår i browseren. Del ikke personlige eller følsomme oplysninger i en offentlig skoledemo.

## Licens

Llama 3.2 er underlagt Metas Llama 3.2 Community License. Se licensvilkårene, før du offentliggør eller videreudvikler demoen.

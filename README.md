## Title of the Project
A fully local and multimodal (OCR supported) RAG Application where students can upload documents and use the LLM and the features that come with this application to study effectively.

## About
his project introduces an Offline Multimodal RAG (Retrieval-Augmented Generation) System designed specifically for students who lack stable internet access. The system allows users to upload PDFs, scanned notes, or images, which are processed through OCR and text extraction to build a local knowledge base. Using embeddings and FAISS vector search, the system retrieves the most relevant information and combines it with a locally running LLM through Ollama to generate accurate, context-aware answers. All features—including ingestion, retrieval, LLM inference, and chat history storage ; run completely offline, making the system highly accessible and privacy-preserving. The user interface is built with lightweight HTML/CSS and packaged as a standalone .exe, enabling seamless use even on low-end devices. Overall, the project empowers students with an intelligent, offline study assistant that works anywhere, anytime.

## Features

- Fully local model (after you download it), which is only around 2 gigabytes.
- Document caching so that students dont have to upload the same document twice.
- Fast document indexing - upload as many documents as you want.
- LLM responses are fast and come with highlighted sources for easier reference.
- Every chat has its own Document index - use different chats for different study materials
- Comes with in built chat memory - ask follow up questions with ease.
- Comes with OCR - upload images where you cant copy text and learn.
- Print your conversations for later use!
- The entire framework is designed keeping low end systems (with less RAM and low end GPUs) in mind.

## Requirements
### For development

* Operating System - Windows 10 / Windows 11 (offline compatible)
* Programming Language - Python
* Interface - HTML, CSS, JavaScript (lightweight UI)
* Packaging - .exe built using PyInstaller
* Local LLM Runtime - Ollama (model downloaded once and used offline)
* Python dependencies (as listed in requirements.txt)

### For users
* Processor	Dual-Core CPU (2.0 GHz or higher)
* Hard Disk	5–10 GB free space (for embeddings, OCR, model weights)
* RAM	4 GB (minimum), 8 GB recommended
* Keyboard/Mouse	Standard input devices



## System Architecture
<!--Embed the system architecture diagram as shown below-->

![alt text](architecture.png)

## Output

<!--Embed the Output picture at respective places as shown below as shown below-->
#### Output1 - Chat streaming
![alt text](output1.png)

#### Output2 - Chat memory

![alt text](output2.png)


## Results and Impact

As shown, the Local RAG Student assistant works really well on both edge devices and good devices. This allows students to learn freely anytime anywhere without having to rely on the internet or cloud AI providers. This means any student with a decent device can leverage the power of multimodal AI and learn efficiently.

## Articles published / References
[1] Zhu, C., Xie, L., & Wang, Y. (2025). Empowering Edge Intelligence: On-Device AI Models. arXiv preprint arXiv:2503.06027.

[2] Chen, J., Zhang, X., & Li, Y. (2024). mRAG: Multi-Modal Retrieval-Augmented Generation. Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing (EMNLP).

[3] Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., ... & Riedel, S. (2020). Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks. arXiv preprint arXiv:2005.11401.





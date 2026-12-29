const defaultComplaints = [];

export class ComplaintModel {
    static STORAGE_KEY = 'agadir_complaints';

    static init() {
        // Retire les deux plaintes d'exemple gardées par les navigateurs qui ont déjà ouvert le site.
        try {
            const liste = JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
            const propres = liste.filter(c => c.id !== 'TKT-2026-001' && c.id !== 'TKT-2026-002');
            if (propres.length !== liste.length) this.saveAll(propres);
        } catch (e) {}
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultComplaints));
        }
    }

    static getAll() {
        this.init();
        try {
            return JSON.parse(localStorage.getItem(this.STORAGE_KEY)) || [];
        } catch (e) {
            return defaultComplaints;
        }
    }

    static getById(ticketId) {
        const list = this.getAll();
        return list.find(item => item.id.toUpperCase() === ticketId.trim().toUpperCase());
    }

    static saveAll(list) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list));
    }

    static add(data) {
        const list = this.getAll();
        const randomNum = Math.floor(100 + Math.random() * 900);
        const ticketId = `TKT-${new Date().getFullYear()}-${randomNum}`;
        const newComplaint = {
            id: ticketId,
            name: data.name,
            phone: data.phone || '',
            email: data.email || '',
            subject: data.subject,
            category: data.category || 'عام',
            details: data.details,
            status: 'قيد النظر',
            response: 'طلبكم قيد الدراسة والمراجعة من طرف المصلحة المختصة بالجماعة.',
            createdDate: new Date().toLocaleDateString('ar-MA', { day: 'numeric', month: 'long', year: 'numeric' })
        };
        list.unshift(newComplaint);
        this.saveAll(list);
        return newComplaint;
    }

    static updateStatus(ticketId, status, responseNote) {
        let list = this.getAll();
        list = list.map(item => {
            if (item.id === ticketId) {
                return {
                    ...item,
                    status: status || item.status,
                    response: responseNote !== undefined ? responseNote : item.response
                };
            }
            return item;
        });
        this.saveAll(list);
    }

    static delete(ticketId) {
        let list = this.getAll();
        list = list.filter(item => item.id !== ticketId);
        this.saveAll(list);
    }
}

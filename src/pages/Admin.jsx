
import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const Admin = () => {
    const [user, setUser] = useState(null)
    const [isAdmin, setIsAdmin] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [title, setTitle] = useState('')
    const [photoA, setPhotoA] = useState(null)
    const [photoB, setPhotoB] = useState(null)
    const [battles, setBattles] = useState([])
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const checkAdmin = async (currentUser) => {
        const { data, error } = await supabase
            .from('admins')
            .select('user_id')
            .eq('user_id', currentUser.id)
            .maybeSingle()
        console.log('Admin data:', data)
        console.log('Admin error:', error)

        if (error || !data) {
            await supabase.auth.signOut()
            setMessage('You are not an admin.')
            return
        }

        setUser(currentUser)
        setIsAdmin(true)
        getBattles()
    }

    useEffect(() => {
        const checkSession = async () => {
            const { data } = await supabase.auth.getSession()

            if (data.session?.user) {
                checkAdmin(data.session.user)
            }
        }

        checkSession()
    }, [])

    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage('')

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        })

        if (error) {
            setMessage(error.message)
        } else {
            await checkAdmin(data.user)
        }

        setLoading(false)
    }

    const getBattles = async () => {
        const { data, error } = await supabase
            .from('battles')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            setMessage(error.message)
        } else {
            setBattles(data || [])
        }
    }

    const uploadPhoto = async (file) => {
        const extension = file.name.split('.').pop()
        const path = `${user.id}/${crypto.randomUUID()}.${extension}`

        const { error } = await supabase.storage
            .from('battle-photos')
            .upload(path, file)

        if (error) throw error

        const { data } = supabase.storage
            .from('battle-photos')
            .getPublicUrl(path)

        return data.publicUrl
    }

    const createBattle = async (e) => {
        e.preventDefault()

        if (!title.trim() || !photoA || !photoB) {
            setMessage('Title and both photos are required.')
            return
        }

        setLoading(true)
        setMessage('Uploading photos...')

        try {
            const urlA = await uploadPhoto(photoA)
            const urlB = await uploadPhoto(photoB)

            const { error } = await supabase
                .from('battles')
                .insert({
                    title,
                    photo_a: urlA,
                    photo_b: urlB,
                    is_active: true
                })

            if (error) throw error

            setTitle('')
            setPhotoA(null)
            setPhotoB(null)
            e.target.reset()
            setMessage('Battle published successfully!')
            getBattles()
        } catch (error) {
            setMessage(error.message)
        }

        setLoading(false)
    }

    const deleteBattle = async (id) => {
        if (!confirm('Delete this battle?')) return

        const { error } = await supabase
            .from('battles')
            .delete()
            .eq('id', id)

        if (error) {
            setMessage(error.message)
        } else {
            setMessage('Battle deleted.')
            getBattles()
        }
    }

    const logout = async () => {
        await supabase.auth.signOut()
        setUser(null)
        setIsAdmin(false)
        setMessage('')
    }

    return (
        <div className="min-h-screen bg-slate-950 p-5 text-white">
            <div className="mx-auto max-w-3xl">

                <h1 className="mb-8 text-3xl font-black">
                    VOTE<span className="text-purple-500">X</span> ADMIN
                </h1>

                {!isAdmin ? (
                    <form onSubmit={handleLogin}
                        className="space-y-4 rounded-2xl border border-white/10 bg-slate-900 p-6">

                        <h2 className="text-xl font-bold">Admin Login</h2>

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl bg-slate-800 p-3 outline-none"
                            required
                        />

                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full rounded-xl bg-slate-800 p-3 pr-12 outline-none"
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                            >
                                {showPassword ? '🙈' : '👁️'}
                            </button>
                        </div>

                        <button disabled={loading}
                            className="w-full rounded-xl bg-purple-600 py-3 font-bold">
                            {loading ? 'Please wait...' : 'Login'}
                        </button>
                    </form>
                ) : (
                    <>
                        <div className="mb-6 flex items-center justify-between">
                            <p className="text-slate-400">Welcome, Admin</p>
                            <button onClick={logout}
                                className="rounded-lg bg-red-600 px-4 py-2">
                                Logout
                            </button>
                        </div>

                        <form onSubmit={createBattle}
                            className="space-y-5 rounded-2xl border border-white/10 bg-slate-900 p-6">

                            <h2 className="text-xl font-bold">Create New Battle</h2>

                            <input
                                type="text"
                                placeholder="Battle title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full rounded-xl bg-slate-800 p-3 outline-none"
                                required
                            />

                            <label className="block">
                                <span className="mb-2 block text-sm">Photo A</span>
                                <input type="file" accept="image/*"
                                    onChange={(e) => setPhotoA(e.target.files[0])}
                                    className="w-full text-sm" required />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm">Photo B</span>
                                <input type="file" accept="image/*"
                                    onChange={(e) => setPhotoB(e.target.files[0])}
                                    className="w-full text-sm" required />
                            </label>

                            <button disabled={loading}
                                className="w-full rounded-xl bg-purple-600 py-3 font-bold disabled:opacity-50">
                                {loading ? 'Publishing...' : 'Publish Battle'}
                            </button>
                        </form>

                        <div className="mt-8 space-y-3">
                            <h2 className="text-xl font-bold">Your Battles</h2>

                            {battles.map((battle) => (
                                <div key={battle.id}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-900 p-4">
                                    <div>
                                        <p className="font-semibold">{battle.title}</p>
                                        <p className="text-xs text-slate-400">
                                            {battle.votes_a + battle.votes_b} total votes
                                        </p>
                                    </div>

                                    <button onClick={() => deleteBattle(battle.id)}
                                        className="rounded-lg bg-red-600 px-3 py-2 text-sm">
                                        Delete
                                    </button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {message && (
                    <p className="mt-5 text-center text-sm text-purple-400">
                        {message}
                    </p>
                )}
            </div>
        </div>
    )
}

export default Admin

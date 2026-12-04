import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register({ universities = [] }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        university_id: '',
        password: '',
        password_confirmation: '',
    });

    const selectedUniversity = universities.find(
        (university) =>
            String(university.id) === String(data.university_id)
    );

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () =>
                reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Student Registration" />

            <div className="mb-6 text-center">
                <h1 className="text-3xl font-bold text-indigo-600">
                    NEST
                </h1>

                <h2 className="mt-3 text-xl font-semibold dark:text-white">
                    Create your student account
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Find your room. Find your roommate.
                    Connect with other university students.
                </p>
            </div>

            <form onSubmit={submit}>

                {/* Full Name */}
                <div>
                    <InputLabel
                        htmlFor="name"
                        value="Full Name"
                    />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) =>
                            setData('name', e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.name}
                        className="mt-2"
                    />
                </div>

                {/* University */}
                <div className="mt-4">
                    <InputLabel
                        htmlFor="university_id"
                        value="Select Your University"
                    />

                    <select
                        id="university_id"
                        value={data.university_id}
                        onChange={(e) =>
                            setData('university_id', e.target.value)
                        }
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                        required
                    >
                        <option value="">
                            Choose your university
                        </option>

                        {universities.map((university) => (
                            <option
                                key={university.id}
                                value={university.id}
                            >
                                {university.name}
                            </option>
                        ))}
                    </select>

                    <InputError
                        message={errors.university_id}
                        className="mt-2"
                    />
                </div>

                {/* University Email */}
                <div className="mt-4">
                    <InputLabel
                        htmlFor="email"
                        value="University Email Address"
                    />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="email"
                        placeholder={
                            selectedUniversity
                                ? `student@${selectedUniversity.email_domain.replace(/^@/, '')}`
                                : 'Enter your university email'
                        }
                        onChange={(e) =>
                            setData('email', e.target.value.toLowerCase())
                        }
                        required
                    />

                    {selectedUniversity && (
                        <p className="mt-2 text-xs text-gray-500">
                            Required university domain: @
                            {selectedUniversity.email_domain.replace(/^@/, '')}
                        </p>
                    )}

                    <InputError
                        message={errors.email}
                        className="mt-2"
                    />
                </div>

                {/* Password */}
                <div className="mt-4">
                    <InputLabel
                        htmlFor="password"
                        value="Password"
                    />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password', e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.password}
                        className="mt-2"
                    />
                </div>

                {/* Confirm Password */}
                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                    />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData(
                                'password_confirmation',
                                e.target.value
                            )
                        }
                        required
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="mt-5 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700 dark:bg-gray-800 dark:text-indigo-300">
                    NEST is exclusively available to university
                    students with an approved university email address.
                </div>

                <PrimaryButton
                    className="mt-6 flex w-full justify-center"
                    disabled={processing}
                >
                    {processing
                        ? 'Creating Account...'
                        : 'Create Student Account'}
                </PrimaryButton>

                <div className="mt-5 text-center">
                    <span className="text-sm text-gray-500">
                        Already have an account?{' '}
                    </span>

                    <Link
                        href={route('login')}
                        className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                        Log in
                    </Link>
                </div>

            </form>
        </GuestLayout>
    );
}
